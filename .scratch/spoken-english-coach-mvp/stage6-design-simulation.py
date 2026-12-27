# -*- coding: utf-8 -*-
# Independent fixtures for design review. These are not product domain services or runtime tests.
from __future__ import annotations

from dataclasses import dataclass, field
from copy import deepcopy
from collections import Counter
from itertools import combinations
G='PSTF'
@dataclass
class Goal:
    baseline: int|None=None
    daily: int=0
    transfer: int|None=None
    count: int=0
    recent: int=0

def choose(state,day,blocked=()):
    gs=[g for g in G if g not in blocked]
    if day==14:
        return ('summary',min(gs,key=lambda g:(state[g].baseline is None,state[g].transfer is not None,state[g].transfer or 0,G.index(g))))
    needs=[g for g in gs if state[g].baseline is None]
    if needs:return ('baseline',needs[0])
    eligible=[g for g in gs if state[g].daily>=1 and (state[g].transfer is None or day-state[g].transfer>=2)]
    if eligible:return ('migration',min(eligible,key=lambda g:(state[g].transfer is not None,state[g].transfer or 0,state[g].count,G.index(g))))
    return ('daily',min(gs,key=lambda g:(state[g].count,state[g].recent,G.index(g))))

def adopt(state,task,day):
    kind,g=task;x=state[g];x.count+=1;x.recent=day
    if kind=='baseline':assert x.baseline is None;x.baseline=day
    elif kind=='daily':assert x.baseline is not None;x.daily+=1
    elif kind=='migration':assert x.baseline and x.daily>=1 and (x.transfer is None or day-x.transfer>=2);x.transfer=day;x.daily=0
    else:x.transfer=day;x.daily=0

expected=[('baseline',g) for g in G]+[item for g in G for item in [('daily',g),('migration',g)]]+[('daily','P'),('summary','P')]
state={g:Goal() for g in G};auto=[]
for d in range(1,15):
    task=choose(state,d);auto.append(task);adopt(state,task,d)
assert auto==expected,(auto,expected)
print('默认无竞争',','.join(f'{d}:{k}/{g}' for d,(k,g) in enumerate(auto,1)))
@dataclass
class Chunk:
    level:int=0 # pending, initial, recall, fluent, natural
    interval:int=0
    due:int|None=None
    formal:list=field(default_factory=list)
    correct:int=0
    natural:set=field(default_factory=set)
    remedial:bool=False
    def drill(self,d):
        assert not self.level;self.level=1;self.interval=1;self.due=d+1
    def promote(self,independent,old):
        # The fixture supplies both the ID and an independently verified scene.
        if old != 3 or not independent:
            return
        for (day1, id1, scene1), (day2, id2, scene2) in combinations(self.natural, 2):
            if day1 != day2 and id1 != id2 and scene1 != scene2:
                self.level = 4
                return
    def review(self,d,res):
        if res in ('alternative','unverified','prompted'):return False
        assert self.due is not None and self.due<=d and not any(x[0]==d for x in self.formal)
        old=self.level;self.formal.append((d,res));intervals=[1,3,7,14,30,60];index=intervals.index(self.interval)
        if res=='fluent':self.interval=intervals[min(index+1,5)]
        elif res=='difficult':self.interval=intervals[max(index-1,0)]
        else:self.interval=1;self.remedial=True
        self.due=d+self.interval
        if old==1:self.level=2
        elif old==2 and len(self.formal)>=2 and all(x[1]=='fluent' for x in self.formal[-2:]) and self.formal[-2][0]<d:self.level=3
        self.promote(res in ('fluent','difficult'),old)
        return True
    def transfer(self,d,res,*,due=False,correct=0,independent=False,
                 natural_use=False,scenario_id=None,scene=None):
        old=self.level;self.correct+=correct
        if natural_use:
            assert independent and correct > 0 and scenario_id is not None and scene
            self.natural.add((d, scenario_id, scene))
        formal=due and self.review(d,res)
        if not formal:self.promote(independent and correct>0,old)
        return bool(formal)
# Default PL21: the saved P evaluation is pending when the day-6 plan is published.
# The learner skips D on days 4 and 5 after allocation, then completes the new day-6 item.
state={g:Goal() for g in G};chunks={g:Chunk() for g in 'ABCD'}
initial={2:'AB',3:'C',6:'D'};recall={3:'AB',4:'C',6:'AB',8:'C',10:'D',13:'AB'}
counts=Counter();reserved=[];used=[];dates=[];frozen={};trace=[];pending=None
for d in range(1,15):
    task=choose(state,d,blocked=('P',) if pending else ())
    kind,g=task; names=recall.get(d,''); drills=initial.get(d,'')
    observations='CDB' if d==7 else 'B' if d==14 else ''
    selected_due={c for c in observations if chunks[c].due is not None and chunks[c].due<=d}
    expected_due={c for c in chunks if chunks[c].due is not None and chunks[c].due<=d}
    assert not set(names)&selected_due
    assert set(names)|selected_due==expected_due,(d,names,selected_due,expected_due)
    for c in drills: assert chunks[c].level==0 and d>1
    allocated_drills = 'D' if d in (4, 5) else drills
    if d in (4, 5):
        assert chunks['D'].level == 0 and 20 - 10 - 2 * len(names) >= 4
    n = 10 + 2 * len(names) + 4 * len(allocated_drills)
    assert n <= 20
    reserved.append(n)
    used.append(10 + 2 * len(names) + 4 * len(drills))
    plan = (task, tuple(names), tuple(allocated_drills), tuple(observations), n)
    frozen[d] = plan
    if d==5:pending=(task,d)
    else:
        adopt(state,task,d)
        if pending:adopt(state,*pending);pending=None
    counts[kind]+=1
    if d==7:
        assert kind=='migration' and g=='P' and selected_due=={'C','D'}
        assert not chunks['B'].transfer(7,'fluent',correct=1,independent=True,
                                        natural_use=True,scenario_id=7,scene='import')
        assert not chunks['C'].transfer(7,'alternative',due=True)
        assert chunks['D'].transfer(7,'fluent',due=True,correct=1,independent=True,
                                    natural_use=True,scenario_id=7,scene='import')
        counts['credit']+=1
        assert chunks['B'].due==13 and chunks['C'].due==7 and chunks['D'].due==10
    if d==14:
        assert kind=='summary' and g=='P'
        assert not chunks['B'].transfer(14,'fluent',correct=4,independent=True,
                                        natural_use=True,scenario_id=14,scene='recovery')
        assert chunks['B'].level==4
    for c in names:assert chunks[c].review(d,'fluent');counts['recall']+=1
    for c in drills:chunks[c].drill(d);counts['drill']+=2
    assert frozen[d]==plan
    trace.append(f'{d}:{kind}/{g}|{n}/{used[-1]}')
assert counts==Counter(baseline=4,daily=5,migration=4,summary=1,drill=8,recall=9,credit=1),counts
assert {c:x.due for c,x in chunks.items()}==dict(A=27,B=27,C=15,D=17)
assert [chunks[c].level for c in 'ABCD']==[3,4,3,3]
assert (chunks['B'].correct,len(chunks['B'].natural),len(chunks['B'].formal))==(5,2,3)
assert sum(len(c.formal) for c in chunks.values())==10
report=deepcopy(chunks);assert chunks['C'].review(15,'fluent') and chunks['C'].due==29 and report['C'].due==15
assert sum(reserved) == 182 and sum(used) == 174
assert [reserved[i] - used[i] for i in range(14)] == [0, 0, 0, 4, 4] + [0] * 9
assert sum(1 + len(plan[1]) + len(plan[2]) for plan in frozen.values()) == 29
print('默认 PL21 预留/已用', ','.join(trace))
print('预留', sum(reserved), '已用', sum(used), '每日最大', max(reserved), 'counts', counts,
      '期末日期', {c:x.due for c,x in report.items()}, 'C个人复习至', chunks['C'].due)
# Use independent results to test interval limits and no-credit branches.
x=Chunk(3,7,5);assert x.review(7,'difficult') and (x.level,x.interval,x.due)==(3,3,10);assert x.review(10,'wrong') and (x.level,x.interval,x.due,x.remedial)==(3,1,11,True)
assert Chunk(3,1,1).review(1,'difficult');y=Chunk(3,60,1);assert y.review(1,'fluent') and y.due==61
x=Chunk(1,1,2);assert x.review(2,'forgotten') and (x.level,x.due)==(2,3)
x=Chunk(2,3,7);assert not x.transfer(7,'prompted',due=True,correct=1);assert not x.review(7,'alternative') and x.due==7 and len(x.formal)==0 and x.correct==1
x=Chunk(2,3,7,[(4,'fluent')])
x.natural={(1,1,'a'),(2,2,'b')}
assert x.review(7,'fluent') and x.level==3
assert x.review(14,'fluent') and x.level==4
# Budget arithmetic and independent stale/close and adoption order table.
assert [10+4*min(4,(b-10)//4) for b in (10,15,20)]==[10,14,18]
assert min(6,10//2)==5
for first in ['close','adopt']:
    facts={'duration':80,'assessment':1,'closed':False,'basis':None,'adopted':False}
    for e in (first,'adopt' if first=='close' else 'close'):
        if e=='adopt':facts['assessment']+=int(not facts['adopted']);facts['adopted']=True
        else:facts['basis']=(facts['duration'],facts['assessment']);facts['closed']=True
    assert facts['basis']==(80,1 if first=='close' else 2) and facts['assessment']==2
# A draft chooses from an ordinary snapshot; final publication rechecks hard constraints.
def publish(existing, draft, current_topic, current_budget):
    if existing is not None:
        return existing
    if (draft[0], draft[1]) != (current_topic, current_budget):
        return None
    return draft

original=('T1',20,('conversation','recall-A'))
assert publish(None,original,'T1',20)==original
assert publish(None,original,'T2',20) is None
assert publish(None,original,'T1',15) is None
assert publish(original,('T2',15,('initial-B',)),'T2',15)==original

# Exercise the two commitment checkpoints with a controlled in-memory fact ledger.
ledger={'records':{},'units':0,'formal':set(),'assessments':{},'work':{}}
def submit(state,key,content,fail=False):
    if key in state['records']:
        return 'same' if state['records'][key]==content else 'conflict'
    if fail:
        return 'rollback'
    state['records'][key]=content
    state['units']+=1
    state['work'][key]='queued'
    return 'saved'
def adopt_result(state,key,need,assessment,fail=False):
    assert key in state['records']
    if key in state['assessments']:
        return 'same' if state['assessments'][key]==assessment else 'conflict'
    if fail:
        return 'rollback'
    state['assessments'][key]=assessment
    state['formal'].add(need)
    state['work'][key]='succeeded'
    return 'adopted'
assert submit(ledger,'K','answer',fail=True)=='rollback' and ledger['units']==0
assert submit(ledger,'K','answer')=='saved'
assert submit(ledger,'K','answer')=='same' and ledger['units']==1
assert submit(ledger,'K','different')=='conflict' and ledger['units']==1
assert adopt_result(ledger,'K',('A',7),1,fail=True)=='rollback' and not ledger['formal']
assert ledger['work']['K']=='queued' and ledger['records']['K']=='answer'
assert adopt_result(ledger,'K',('A',7),1)=='adopted'
assert adopt_result(ledger,'K',('A',7),1)=='same' and len(ledger['formal'])==1 and ledger['units']==1
print('正常/迟到采用、区间边界、提示/替代、自然升级、发布预算条件演算通过')
assert 14*300*80000+17*20*32000==346_880_000
assert 14*480*80000+17*20*32000==548_480_000
assert 14*300+17*20==4540
print('容量/时长复算:346.88MB/548.48MB; 4540s; 双路1.28Mbit/s净载荷')
