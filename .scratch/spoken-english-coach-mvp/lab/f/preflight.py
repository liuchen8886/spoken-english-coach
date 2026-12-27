"""F 组整场与恢复的前置检查。默认只读本机，不发起通话、不调用模型、不输出密钥。"""
import argparse
import base64
import json
import os
import secrets
import shutil
import socket
import ssl
import stat
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.parse import urlsplit, urlunsplit
from urllib.request import Request, urlopen


HERE = Path(__file__).resolve().parent
REPO = HERE.parents[3]
DESIGN = REPO / '.scratch' / 'spoken-english-coach-mvp'
DEFAULT_OUT = HERE / 'preflight.json'
DEFAULT_KEYFILE = Path.home() / '.config' / 'spoken-english-coach' / 'keys.json'

SESSIONS = (
    dict(id='F01', device='手机', accounts=('甲',), minutes=5, mode='单路',
         scenario='正常通话', special_requirements=()),
    dict(id='F02', device='手机', accounts=('甲',), minutes=8, mode='单路',
         scenario='到时上限（T03 前提）',
         special_requirements=('5 分钟后继续', '缺必答信息直至预算归零', '结束原因为到时，沟通结果为未达成')),
    dict(id='F03', device='手机', accounts=('甲',), minutes=5, mode='双路并行',
         scenario='与 F04 同时进行 5 分钟',
         special_requirements=('与 F04 同时进行', '已提交短口答可等待，不挤掉进行中的对话')),
    dict(id='F04', device='电脑', accounts=('乙',), minutes=5, mode='双路并行',
         scenario='与 F03 同时进行 5 分钟',
         special_requirements=('与 F03 同时进行', '已提交短口答可等待，不挤掉进行中的对话')),
    dict(id='F05', device='手机', accounts=('甲',), minutes=8, mode='双路并行',
         scenario='与 F06 同时进行 8 分钟',
         special_requirements=('与 F06 同时进行', '到时上限独立结算')),
    dict(id='F06', device='电脑', accounts=('乙',), minutes=8, mode='双路并行',
         scenario='与 F05 同时进行 8 分钟',
         special_requirements=('与 F05 同时进行', '到时上限独立结算')),
)

RECOVERY_BRANCHES = (
    dict(id='T04-active-end', kind='主动结束', expected='保留已确认片段和原声，重开状态与已保存内容一致'),
    dict(id='T04-network-drop', kind='网络中断', expected='保留有效片段，HTTP 可用时仍可查看记录并恢复'),
    dict(id='T05-analysis-timeout', kind='分析超时', expected='作答只保存一次，只重试未完成分析，不在成功前改期'),
    dict(id='T05-report-failure', kind='报告失败', expected='只重试报告，不追加对话或重复计入培训结果'),
    dict(id='T05-unsafe-output', kind='不安全输出', expected='问题内容不播放、不进入评价，失败阶段可核对'),
)

REQUIRED_OBSERVATIONS = (
    'speech_end_to_first_playback_ms',
    'interruption_to_stop_playback_ms',
    'confirm_to_first_short_sentence_ms',
    'first_audio_chunk_ms',
    'browser_first_playback_ms',
    'submit_to_feedback_readable_ms',
    'valid_audio_ranges',
    'host_resources',
    'model_usage_and_cost',
    'duplicate_effects',
)

SESSION_REQUIREMENTS = (
    '至少一次短停后继续',
    '至少一次澄清',
    '至少一次真实插话',
    '至少三个完整接话回合',
    '未被追问回答保留原声',
    '同机核对实际播放帧与停播时刻',
)

RUNTIME_NAMES = {
    'Dockerfile', 'docker-compose.yml', 'docker-compose.yaml', 'compose.yml', 'compose.yaml',
    'pyproject.toml', 'requirements.txt', 'alembic.ini', 'package.json',
}
RUNTIME_DIRS = {'backend', 'server', 'web', 'frontend', 'src', 'app', 'migrations'}
SKIP_DIRS = {'.git', '.scratch', 'docs', 'prototype-design', 'prototype-mvp', 'node_modules', '.venv', 'venv'}


def matrix_summary():
    sessions = [dict(row, accounts=list(row['accounts']),
                     special_requirements=list(row['special_requirements']),
                     requirements=list(SESSION_REQUIREMENTS)) for row in SESSIONS]
    return dict(
        sessions=sessions,
        session_count=len(sessions),
        call_minutes=sum(row['minutes'] for row in sessions),
        recovery_branches=[dict(row) for row in RECOVERY_BRANCHES],
        recovery_count=len(RECOVERY_BRANCHES),
        observations=list(REQUIRED_OBSERVATIONS),
    )


def scan_runtime(root):
    found = []
    for base, dirs, files in os.walk(root):
        dirs[:] = [name for name in dirs if name not in SKIP_DIRS]
        base_path = Path(base)
        rel_dir = base_path.relative_to(root)
        parts = set(rel_dir.parts)
        for name in files:
            path = base_path / name
            rel = str(path.relative_to(root))
            if name in RUNTIME_NAMES or (parts & RUNTIME_DIRS):
                found.append(rel)
    found.sort()
    return found


def sanitize_url(raw):
    parsed = urlsplit(raw)
    if parsed.username or parsed.password:
        raise ValueError('URL 中不得内嵌用户名或密码')
    host = parsed.hostname or ''
    port = f':{parsed.port}' if parsed.port else ''
    return urlunsplit((parsed.scheme, host + port, parsed.path or '/', '', ''))


def probe_https(raw, timeout=5):
    shown = sanitize_url(raw)
    parsed = urlsplit(raw)
    if parsed.scheme != 'https':
        return dict(status='missing', evidence='需要 https:// 地址', target=shown)
    request = Request(raw, method='GET', headers={'User-Agent': 'spoken-english-coach-f-preflight/1'})
    try:
        with urlopen(request, timeout=timeout, context=ssl.create_default_context()) as response:
            code = response.status
            final = urlsplit(response.geturl())
        if final.scheme != 'https' or final.hostname != parsed.hostname:
            return dict(status='manual_not_completed', evidence='入口发生跨来源或降级重定向，需人工确认',
                        target=shown)
        status = 'available' if code < 400 else 'manual_not_completed'
        return dict(status=status, evidence=f'HTTPS 证书校验通过，HTTP {code}', target=shown)
    except HTTPError as exc:
        status = 'manual_not_completed' if exc.code in (401, 403) else 'missing'
        return dict(status=status, evidence=f'HTTPS 响应 HTTP {exc.code}，未能确认应用入口', target=shown)
    except (URLError, OSError, ssl.SSLError) as exc:
        return dict(status='missing', evidence=f'HTTPS 不可达或证书失败：{type(exc).__name__}', target=shown)


def probe_wss(raw, timeout=5):
    shown = sanitize_url(raw)
    parsed = urlsplit(raw)
    if parsed.scheme != 'wss' or not parsed.hostname:
        return dict(status='missing', evidence='需要 wss:// 地址', target=shown)
    port = parsed.port or 443
    path = parsed.path or '/'
    if parsed.query:
        path += '?' + parsed.query
    key = base64.b64encode(secrets.token_bytes(16)).decode('ascii')
    headers = (
        f'GET {path} HTTP/1.1\r\n'
        f'Host: {parsed.hostname}:{port}\r\n'
        'Upgrade: websocket\r\n'
        'Connection: Upgrade\r\n'
        f'Sec-WebSocket-Key: {key}\r\n'
        'Sec-WebSocket-Version: 13\r\n\r\n'
    ).encode('ascii')
    try:
        with socket.create_connection((parsed.hostname, port), timeout=timeout) as plain:
            with ssl.create_default_context().wrap_socket(plain, server_hostname=parsed.hostname) as conn:
                conn.sendall(headers)
                response = conn.recv(4096).decode('iso-8859-1', 'replace')
        first = response.splitlines()[0] if response else ''
        if ' 101 ' in first:
            status = 'available'
        elif any(f' {code} ' in first for code in (401, 403)):
            status = 'manual_not_completed'
        else:
            status = 'missing'
        return dict(status=status, evidence=f'WSS 升级响应：{first or "空响应"}', target=shown)
    except (OSError, ssl.SSLError, socket.timeout) as exc:
        return dict(status='missing', evidence=f'WSS 不可达或升级失败：{type(exc).__name__}', target=shown)


def credential_presence(path):
    path = Path(path)
    required = ('deepseek.apikey', 'tingwu.appkey', 'ali_access_key_id',
                'ali_access_key_secret', 'dashscope.apikey')
    result = dict(file_exists=path.exists(), required_names=required)
    if not path.exists():
        result.update(status='missing', mode=None, present={name: False for name in required})
        return result
    mode = stat.S_IMODE(path.stat().st_mode)
    result['mode'] = oct(mode)
    private_mode = mode & 0o077 == 0
    try:
        data = json.loads(path.read_text())
    except (OSError, ValueError):
        result.update(status='missing', mode=oct(mode), present={name: False for name in required},
                      error='keys.json 不可读或不是有效 JSON')
        return result
    present = {}
    for dotted in required:
        value = data
        for part in dotted.split('.'):
            value = value.get(part) if isinstance(value, dict) else None
        present[dotted] = isinstance(value, str) and bool(value)
    ok = private_mode and all(present.values())
    result.update(status='available' if ok else 'missing', present=present,
                  evidence='只检查键名与是否存在，不读取或输出密钥值')
    if not private_mode:
        result['error'] = 'keys.json 权限过宽，应为 600'
    return result


def tool_state():
    binaries = {name: shutil.which(name) for name in
                ('python3', 'node', 'ffmpeg', 'ffprobe', 'afplay', 'curl', 'openssl', 'docker')}
    apps = {name: Path('/Applications').joinpath(name + '.app').exists()
            for name in ('Google Chrome', 'Safari')}
    docker = dict(client=bool(binaries['docker']), daemon=False)
    if docker['client']:
        try:
            done = subprocess.run(['docker', 'version', '--format', '{{.Server.Version}}'],
                                  capture_output=True, text=True, timeout=4, check=False)
            docker['daemon'] = done.returncode == 0 and bool(done.stdout.strip())
        except (OSError, subprocess.TimeoutExpired):
            pass
    return dict(binaries={k: bool(v) for k, v in binaries.items()}, browsers=apps, docker=docker)


def prerequisite_rows(root, keyfile, https_url=None, wss_url=None):
    runtime_files = scan_runtime(root)
    tools = tool_state()
    credentials = credential_presence(keyfile)
    https = (probe_https(https_url) if https_url else
             dict(status='missing', evidence='未提供已部署应用的 HTTPS 地址', target=None))
    wss = (probe_wss(wss_url) if wss_url else
           dict(status='missing', evidence='未提供应用同源 WSS 地址', target=None))
    has_static = (root / 'prototype-mvp' / 'index.html').exists()
    rows = [
        dict(id='production_web_runtime', required='独立 Web 应用、后端 WebSocket、媒体入口和持久化任务代码',
             status='available' if runtime_files else 'missing',
             evidence=f'发现运行产物 {len(runtime_files)} 个' if runtime_files else
                      ('仓库中只有设计原型，未发现独立 Web 运行产物' +
                       ('（例如 prototype-mvp/index.html）' if has_static else ''))),
        dict(id='https_origin', required='现有 NAS 证书覆盖的 HTTPS 应用来源', **https),
        dict(id='wss_upgrade', required='与应用同源、可升级的 WSS 入口', **wss),
        dict(id='nas_runtime', required='目标 NAS 的架构、内存、镜像、卷权限和 Docker 运行证据',
             status='manual_not_completed',
             evidence='仓库没有 NAS 配置或运行证据；本机 Docker daemon ' +
                      ('可用' if tools['docker']['daemon'] else '不可用')),
        dict(id='persistence_and_jobs', required='数据库、迁移、后台作业领取和旧结果拒绝的真实实现',
             status='missing', evidence='未发现数据库、迁移或后台作业运行产物'),
        dict(id='backup_restore', required='数据库与媒体卷配套备份及隔离恢复证据',
             status='missing', evidence='未发现备份脚本或隔离恢复结果'),
        dict(id='dual_account_auth', required='甲乙两账号、会话校验和音频/记录越权检查',
             status='missing', evidence='未发现账号、登录或权限实现与测试账号证据'),
        dict(id='media_capture_playback', required='浏览器录音、原声入库、分段播放、实录波形与浏览器停播',
             status='missing', evidence='E 组只用 afplay 验证独立 TTS 播放，未接入浏览器通话与媒体库'),
        dict(id='real_devices_network', required='真实手机、电脑、实际网络和两人通话',
             status='manual_not_completed',
             evidence='本机浏览器存在=' + str(bool(tools['browsers']['Google Chrome'] or tools['browsers']['Safari'])) +
                      '；没有真实手机、双人通话或网络实测证据'),
        dict(id='channel_combination', required='识别、角色生成、合成、播放串成同一场通话',
             status='partial', evidence='B 组听悟、E 组真实 TTS、G 组文字链分别验证；尚未组合为 Web 通话'),
        dict(id='real_material_admission', required='允许真实语音、转写及派生材料进入实际文字模型的数据准入',
             status='policy_blocked', evidence='OPEN-019 仅允许 DeepSeek 官方 API 接收独立构造的虚构文本；完整 F 的真实转写不能送入该渠道'),
        dict(id='recovery_evidence', required='T04 两项和 T05 三项的真实中断及恢复记录',
             status='missing', evidence='实验 G3 仅验证应用侧虚拟作业恢复，尚未连接数据库、进程和 NAS 卷恢复'),
        dict(id='experiment_definition', required='6 场 39 分钟、5 个恢复分支和必测时延字段',
             status='available', evidence='矩阵、分支与观察字段已固化在本脚本中'),
    ]
    return rows, credentials, tools, runtime_files


def build_result(root=REPO, keyfile=DEFAULT_KEYFILE, https_url=None, wss_url=None):
    rows, credentials, tools, runtime_files = prerequisite_rows(root, keyfile, https_url, wss_url)
    blocking_ids = [row['id'] for row in rows if row['status'] not in ('available',)]
    plan = matrix_summary()
    return dict(
        mode='f_preflight_only_no_call_no_model_no_audio',
        generated_at=datetime.now(timezone.utc).isoformat(),
        root=str(root),
        plan=plan,
        prerequisite_rows=rows,
        credentials=credentials,
        local_tools=tools,
        runtime_artifacts=runtime_files,
        full_experiment=dict(
            status='blocked' if blocking_ids else 'ready_for_manual_execution',
            completed_sessions=0,
            planned_sessions=plan['session_count'],
            completed_call_minutes=0,
            planned_call_minutes=plan['call_minutes'],
            completed_recovery_branches=0,
            planned_recovery_branches=plan['recovery_count'],
            blocking_ids=blocking_ids,
        ),
        boundary=dict(
            open019='不向 DeepSeek 官方 API 发送真实语音、转写、真实经历、反馈、报告或派生材料',
            not_claimed='本脚本不执行整场通话、不模拟真人、不代替真实模型或 NAS 验收',
        ),
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=REPO)
    parser.add_argument('--keyfile', type=Path, default=DEFAULT_KEYFILE)
    parser.add_argument('--https-url', help='可选：已部署应用的 HTTPS 地址')
    parser.add_argument('--wss-url', help='可选：与应用同源的 WSS 地址')
    parser.add_argument('--out', type=Path, default=DEFAULT_OUT)
    parser.add_argument('--strict', action='store_true', help='完整 F 未就绪时以非零退出')
    args = parser.parse_args()
    result = build_result(args.root, args.keyfile, args.https_url, args.wss_url)
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
    full = result['full_experiment']
    print(f"完整 F：{full['status']}；计划 {full['planned_sessions']} 场 / "
          f"{full['planned_call_minutes']} 分钟 + {full['planned_recovery_branches']} 个恢复分支")
    for row in result['prerequisite_rows']:
        print(f"- {row['id']}: {row['status']} · {row['evidence']}")
    if args.out:
        print(f'结果：{args.out}')
    if args.strict and full['status'] != 'ready_for_manual_execution':
        return 2
    return 0


if __name__ == '__main__':
    sys.exit(main())
