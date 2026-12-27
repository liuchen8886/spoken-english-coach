# F 组整场与恢复前置检查

`preflight.py` 固定列出 [整场安排](../../design.md#ai-runs) 的 6 场、39 通话分钟和 5 个失败或主动结束分支，并检查当前仓库、本机工具、密钥文件权限与应用入口。它不发起通话、不调用模型、不播放音频，也不会把模拟结果写成整场通过。

```sh
cd .scratch/spoken-english-coach-mvp/lab
python3 -B f/preflight.py --out f/preflight.json

# 出现真实应用入口后，可加做 TLS/WSS 升级探测
python3 -B f/preflight.py --https-url https://app.example.test --wss-url wss://app.example.test/ws --out f/preflight.json
```

`--https-url` 会校验证书并可跟随重定向；`--wss-url` 只做 WebSocket 升级握手，不发送业务数据。两者只输出去掉查询串的来源地址。加 `--strict` 可在仍有阻塞项时返回退出码 2，便于后续联调门禁使用。

检查结果中的 `blocked` 表示完整 F 尚不能开始。当前最关键的阻塞是：仓库没有独立 Web 运行产物、NAS 部署、数据库/恢复实现和双端媒体链路；同时按 OPEN-019，DeepSeek 官方 API 只能接收独立构造的虚构文本，不能接收完整 F 产生的真实转写。
