// Touch menus read the campaign's state. Actions go through the same handlers as play.
function phonePanel(){
 const button=(action,content,attrs='')=>`<button type="button" data-do="${action}" ${attrs}>${content}</button>`
 const stage=STAGES[S.level],pilot=pilotName(),rig=rigData()
 const location=`0${S.level} 　${stage.name} · ${pilot}`
 const panel=(kind,title,subtitle,badge,body)=>`
  <section class="phonePanel pp-${kind}" aria-label="${title}">
   <div class="pp-head"><div><strong>${title}</strong><span>${subtitle}</span></div>${badge}</div>
   ${body}
  </section>`
 const back=button('home','返回主菜单')
 const clock=n=>timeText(n).replaceAll(' ','')
 if(S.mode==='garage'){
  const pilots=['白隼','幽影'].map((name,i)=>button('rig'+i,name,`aria-pressed="${S.rig===i}"`)).join('')
  const upgrades=PERM_UPGRADES.map((u,i)=>{
   const lv=rig[u.key],cost=upgradeCost(u.key)
   return button('buy'+i,`
    <b>${u.name}</b><small>${lv} / ${u.max}</small>
    <span>${u.desc(S.rig)} ${['+12%','+2','+8%','+10'][i]}</span>
    <em class="${cost>profile.credits?'pp-low':''}">${cost?'升级 · '+cost+' 资源':'已满级'}</em>`,cost?'':'disabled')
  }).join('')
  const records=STAGES.slice(1).map((s,i)=>{
   const best=profile.best[i],won=profile.clears[i]
   return `<div style="--tone:${s.color}"><b>0${i+1}</b><span>${s.boss}</span><small>${best?clock(best):won?'已击破':'—'}</small></div>`
  }).join('')
  const note=saveNoticeText.replace('请按 X 导出','请导出存档')
  return panel('garage','机甲车库','永久改装 · 下次出击生效',`<b class="pp-credit">资源　${profile.credits}</b>`,`
   <div class="pp-bays">
    <div class="pp-choice">${pilots}</div>
    <div class="pp-shop">${upgrades}</div>
    <div class="pp-record">
     <div><b>首领战绩　${wonCount()} / ${STAGES.length-1}</b><span>战役通关 ${profile.stats.wins} 次</span></div>
     <div class="pp-times">${records}</div>
    </div>
   </div>
   <div class="pp-note" role="status">${note}</div>
   <div class="pp-actions">${back}${button('export','导出存档')}${button('import','导入存档')}</div>`)
 }
 if(S.mode==='draft'){
  const ready=S.draftTime>=.32
  const glyphs=[
   'M5 26L21 6H34L24 19H41L14 43L21 26Z',
   'M6 10L20 24L6 38H16L30 24L16 10ZM24 10L38 24L24 38H31L45 24L31 10Z',
   'M8 30L14 20L20 19Q31 6 42 6Q42 17 29 28L28 34L18 40L19 30ZM8 40L13 35M24 15L33 24'
  ]
  const cards=loadout.map((m,i)=>{
   const lv=S.mods[i]+1
   return button('mod'+i,`
    <svg viewBox="0 0 48 48" aria-hidden="true"><path d="${glyphs[i]}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/></svg>
    <span><b>${m.name}</b> <small>${lv===2?'升至 Ⅱ':'Ⅰ 级'}</small></span>
    <em>${m.brief(lv)}</em>
    <span>${m.detail(lv)}</span>`,`style="--tone:${m.color}" ${ready?'':'disabled'}`)
  }).join('')
  const tip=S.picks.length?'已装配 '+loadout[S.picks[0]].name+'，再选一次可升级':S.level===1?'清除下一波敌人后，可再改装一次':'选两次改装后出击，可重复选择'
  return panel('draft','选择改装',location,`<b class="pp-count">${S.picks.length+1} / 2</b>`,`
   <div class="pp-cards">${cards}</div>
   <div class="pp-foot">${back}<span>${tip}</span></div>`)
 }
 const paused=S.mode==='pause',lost=S.mode==='lost',clear=S.mode==='clear'
 const title=paused?'战斗暂停':lost?'机甲损毁':stage.boss+' · 已击破'
 const next=clear?STAGES[S.level+1].name:''
 const action=paused?'继续'+(S.returnMode==='draft'?'改装':'战斗'):lost?'重试本关':clear?'前往 '+next:'再次挑战'
 const metrics=[['用时',clock(paused?S.elapsed:S.finalTime)],['吸弹',S.absorbed],['完美闪避',S.perfects],['反击',S.beams]]
 const mods=loadout.map((m,i)=>S.mods[i]?m.name+' '+(S.mods[i]===2?'Ⅱ':'Ⅰ'):'').filter(Boolean)
 const note=paused?(mods.join('　')||'尚未装配改装'):lost?'从本关起点重试':clear?'下一关补满装甲与冲刺，保留改装':'单关挑战完成'
 const retry=paused&&S.level>1&&S.picks.length===2&&!S.finale
 const extra=paused?(retry?button('retry','重试本关'):''):button('garage','机甲车库')
 const audio=paused?`<div class="pp-sound">
  ${screenButton()}
  ${button('sound','声音 '+(muted?'关':'开'),`aria-pressed="${!muted}"`)}
  ${button('music','音乐 '+(musicOff||muted?'关':'开'),`aria-pressed="${!musicOff&&!muted}"`)}
 </div>`:`<b class="pp-credit">${lost?'资源 '+profile.credits:'+'+S.rewardEarned+' 资源'}</b>`
 return panel('summary',title,location,audio,`
  <div class="pp-stats">${metrics.map(([name,value])=>`<div><b>${value}</b>${name}</div>`).join('')}</div>
  <div class="pp-note">${note}</div>
  ${button('resume',action,'class="pp-primary"')}
  <div class="pp-actions">${back}${button('restart','重开战役')}${extra}</div>`)
}
