'use strict'
// Existing games only. Rules here are scoped to a game ID in this browser.
function createGameAccess({games,users,section,dialog,show,refresh,toast,esc,now,info}) {
  const codes = {'巴基斯坦':'PK','印度':'IN','孟加拉':'BD','尼日利亚':'NG','埃及':'EG','菲律宾':'PH','阿联酋':'AE','沙特阿拉伯':'SA','印度尼西亚':'ID','马来西亚':'MY','卡塔尔':'QA','科威特':'KW','阿曼':'OM'}
  const regions=Object.keys(codes)
  const aliases={'孟加拉':'孟加拉国','阿联酋':'阿拉伯联合酋长国 UAE','印度尼西亚':'印尼'}
  const matchesRegion=(v,q)=>v.includes(q)||codes[v].includes(q.toUpperCase())||!!aliases[v]?.includes(q.toUpperCase())
  const userRegions = new Map(users.map((u,i)=>[u.uid,regions[i%regions.length]]))
  const byId = new Map(games.map(g=>[g.id,g]))
  const key = 'yaloka.demo.gameVisibility.existing.v3'
  const legacyKey = 'yaloka.demo.gameVisibility.existing.v2'
  const previousKey = 'yaloka.demo.gameWhitelist.existing.v1'
  const $ = (sel,root=dialog)=>root.querySelector(sel)
  const $$ = (sel,root=dialog)=>Array.from(root.querySelectorAll(sel))
  const validUID = id=>typeof id==='string' && /^[1-9]\d*$/.test(id)
  const distinct = items=>Array.from(new Set(items))
  // 模拟原有全局风控。两类全局白名单仅免风控，地区条件另行判断。
  const globalUIDs=new Set(['820006','820008'])
  const globalRegions=new Set(['巴基斯坦'])
  const blocked=new Set(['820001','820002','820004','820006'])
  const partial=new Map([['820005',new Set([1078])]])
  const legacyAreas=['巴基斯坦','印度','孟加拉']
  // 首页十款展示运营调整后的配置，其他游戏默认不限地区、开放用户为空。
  const examples = new Map([
    [1206,[3,2]], [1169,[0,0]], [1164,[1,7]], [114,[0,2]], [1127,[5,12]],
    [111,[0,0]], [112,[8,1]], [113,[2,4]], [101,[10,0]], [102,[0,6]]
  ])
  const sampleUIDs=['820007','820009','820010','820011','820012','820013','820014','820015','820016','820017','820018','820003']
  const validRule = r=>r && Array.isArray(r.areas) && r.areas.every(a=>regions.includes(a))
    && Array.isArray(r.allow) && r.allow.every(validUID)
  let cache={},legacy=false
  try {
    const current=localStorage.getItem(key)
    legacy=current===null
    cache=JSON.parse(current??localStorage.getItem(legacyKey)??localStorage.getItem(previousKey)??'{}')||{}
  } catch {toast('无法读取本地游戏配置')}
  for(const game of games){
    const saved=cache[game.id]
    const prior=validRule(saved?.rule)?saved.rule:null
    const events=Array.isArray(prior?.events)?prior.events.filter(e=>
      (e?.kind==='areas'||e?.kind==='allow')&&Array.isArray(e.values)&&typeof e.time==='string'):[]
    const [areaCount,uidCount]=examples.get(game.id)||[0,0]
    const start=game.id===1206?1:0
    const oldAreas=legacy&&prior&&!events.some(e=>e.kind==='areas')
      &&prior.areas.length===legacyAreas.length&&legacyAreas.every(a=>prior.areas.includes(a))
    const areas=prior&&!oldAreas?prior.areas:regions.slice(start,start+areaCount)
    let allow=prior?prior.allow:sampleUIDs.slice(0,uidCount)
    // 旧 Demo 的预填 UID 不是运营授权。保留明确添加过的 UID 及全部手动操作历史。
    if(legacy&&prior){
      const oldSeeds=['820006','820008']
      const edits=events.filter(e=>e.kind==='allow')
      const oldSample=distinct([...oldSeeds,...users.map(u=>u.uid).filter(id=>!blocked.has(id)&&!partial.has(id))]).slice(0,uidCount)
      const matches=seed=>allow.length===seed.length&&seed.every(uid=>allow.includes(uid))
      if(!edits.length&&(matches(oldSeeds)||matches(oldSample))){
        allow=sampleUIDs.slice(0,uidCount)
      }else{
        allow=allow.filter(uid=>!oldSeeds.includes(uid)||edits.some(e=>e.action==='add'&&e.values.includes(uid)))
      }
    }
    game.rule={areas,allow,events}
    if(typeof saved?.on==='boolean'){
      game.on=saved.on
      for(const k of ['opened','closed'])if(/^(--|[0-9: -]{19})$/.test(saved[k]))game[k]=saved[k]
    }
  }
  function commit(changes,message,onSaved){
    const next={}
    for(const g of games){
      const {on,opened,closed,rule}=g
      next[g.id]={on,opened,closed,rule,...changes.get(g.id)}
    }
    try {localStorage.setItem(key,JSON.stringify(next))}
    catch {error('保存失败，请检查浏览器的本地存储空间');return}
    changes.forEach((value,id)=>Object.assign(byId.get(id),value))
    if(onSaved){refresh();onSaved(message);return}
    dialog.close()
    refresh()
    toast(message)
  }
  function error(text,el){
    const box=$('[data-alert]')
    box.textContent=text
    box.hidden=false
    if(el)el.focus()
    box.scrollIntoView({block:'nearest'})
  }

  // Selection lives on the rendered page. Rebuilding the rows discards it.
  const checkAll='<input type="checkbox" data-page-check aria-label="全选当前页">'
  const checkbox=g=>`<input type="checkbox" data-game-check="${g.id}" aria-label="选择 ${g.name}（${g.id}）">`
  const selected=()=>$$('[data-game-check]:checked',section).map(c=>byId.get(+c.dataset.gameCheck))
  function bindPage(){
    const host=$('.hg-results',section)
    const boxes=$$('[data-game-check]',host)
    const all=$('[data-page-check]',host)
    all.disabled=!boxes.length
    host.insertAdjacentHTML('afterbegin',`<div class="ga-toolbar" hidden>
      <span aria-live="polite"></span><button class="hg-confirm" data-op="manage">批量名单管理</button>
      <button data-op="enable">批量开启</button><button data-op="disable">批量关闭</button>
      <button data-op="clear" class="hg-link">取消选择</button></div>`)
    const bar=$('.ga-toolbar',host)
    function mark(){
      const n=selected().length
      for(const c of boxes)c.closest('tr').classList.toggle('ga-picked',c.checked)
      all.indeterminate=n>0&&n<boxes.length
      all.checked=n>0&&n===boxes.length
      bar.hidden=!n
      $('span',bar).textContent='本页已选 '+n+' 款游戏'
    }
    all.onchange=()=>{boxes.forEach(c=>c.checked=all.checked);mark()}
    for(const c of boxes)c.onchange=mark
    $('[data-op="clear"]',bar).onclick=()=>{all.checked=false;all.onchange()}
    paintLookup(host)
  }
  function handle(op,id){
    if(!['manage','switch','enable','disable'].includes(op))return
    const targets=id?[byId.get(+id)]:selected()
    if(!targets.length)return
    if(op==='manage')return manage(targets,!id)
    const on=op==='switch'?!targets[0].on:op==='enable'
    const affected=targets.filter(g=>g.on!==on)
    const verb=on?'开启':'关闭'
    if(!affected.length)return toast('所选游戏均已'+verb)
    const title=(id?'':'批量')+verb+'游戏'
    const list=id?`「${targets[0].name}」（游戏ID ${id}）`:`本页选中的 ${targets.length} 款游戏中，将${verb} ${affected.length} 款`
    show(title,`<p>${id?'确定'+verb+list+'吗？':list+'。'}</p>
      ${id?'':gameNames(affected)}
      <p class="ga-hint">${on?'开启后沿用各游戏原有的开放配置。':'关闭后暂停开放，保留原有配置。'}</p>
      <div role="alert" data-alert hidden></div>
      <footer><button data-dismiss>取消</button><button class="hg-confirm">确定${verb}</button></footer>`,true)
    $('.hg-confirm').onclick=()=>{
      const time=now()
      commit(new Map(affected.map(g=>[g.id,{on,[on?'opened':'closed']:time}])),`已${verb} ${affected.length} 款游戏`)
    }
  }
  function gameNames(items){
    return `<details class="ga-names"><summary>查看 ${items.length} 款游戏</summary><div>${items.map(g=>`<span>${g.name}（${g.id}）</span>`).join('')}</div></details>`
  }

  let lookup=null
  const areaScope=areas=>areas.length?`开放地区：${areas.length}`:'不限地区'
  function riskReason(g,uid,region){
    if(globalUIDs.has(uid))return '全局个人白名单'
    if(globalRegions.has(region))return '全局地区白名单'
    if(!userRegions.has(uid)||blocked.has(uid))return ''
    if(partial.has(uid))return partial.get(uid).has(g.id)?'风控允许该游戏':''
    return '风控通过'
  }
  function filter(rows,q){
    const uid=q.uid,region=q.region||userRegions.get(uid)
    lookup=null
    if(!uid&&!region)return rows
    const reasons=new Map()
    lookup={uid,region,reasons}
    // 仅查地区时只核对游戏配置。查 UID 时，两批游戏共用同一份风控结果。
    return rows.filter(g=>{
      if(!g.on)return false
      const {areas,allow}=g.rule
      const reason=uid?riskReason(g,uid,region):(areas.length?'该地区已开放':'不限地区')
      if(!reason)return false
      const openInRegion=!areas.length||areas.includes(region)
      const openToUser=uid&&allow.includes(uid)
      if(!openInRegion&&!openToUser)return false
      reasons.set(g.id,openToUser?'开放用户':reason)
      return true
    })
  }
  function scope(g){
    const {areas,allow}=g.rule
    return `<div class="ga-scope">
      <div><span>开放地区：</span>${areas.length||'不限'}</div>
      <div><span>开放用户：</span>${allow.length}</div>
      ${lookup?`<small>${lookup.reasons.get(g.id)}</small>`:''}</div>`
  }
  function paintLookup(host){
    if(!lookup)return
    const {uid,region}=lookup
    const label=[uid&&'UID '+uid,region].filter(Boolean).join(' · ')
    let note
    if(!uid)note='仅核对已开启游戏的开放地区。输入 UID 可模拟用户实际可见范围。'
    else if(globalUIDs.has(uid))note='模拟 UID 在全局个人白名单中，仅免风控。跨地区访问仍须加入该游戏的开放用户。'
    else if(!region)note='缺少用户地区和风控结果，暂无法确认可见游戏。可选择地区补充查询。'
    else if(globalRegions.has(region))note='模拟该地区已全局加白，仅免风控。跨地区访问仍须加入该游戏的开放用户。'
    else if(!userRegions.has(uid))note='缺少模拟风控结果，暂无法确认可见游戏。'
    else if(blocked.has(uid))note='模拟风控结果为全部不可见。加入开放用户也无法访问。'
    else if(partial.has(uid))note='模拟风控仅允许部分不敏感游戏。开放用户只能跨地区访问这些游戏。'
    else note='模拟风控通过。仅显示符合地区条件或已将该 UID 加入开放用户的已开启游戏。'
    host.insertAdjacentHTML('afterbegin',`<div class="ga-lookup"><b>${esc(label)}</b>　${note}</div>`)
  }
  const countryPicker=`
    <div class="ga-picker">
      <input type="search" role="combobox" aria-label="搜索国家地区" aria-expanded="false" aria-controls="ga-options" aria-autocomplete="list"
        placeholder="输入中文名或国家代码，如菲律宾、PH" autocomplete="off" spellcheck="false">
      <div role="listbox" id="ga-options" class="ga-options" hidden></div>
    </div>
    <div class="ga-count"><span aria-live="polite"></span><button type="button" class="hg-link" data-clear>清空</button></div>
    <div class="ga-tags" aria-label="已选国家地区"></div>`
  function bindCountries(root,existing,changed){
    const input=$('input',root),list=$('.ga-options',root),tags=$('.ga-tags',root)
    const chosen=new Set()
    let active=-1,results=[]
    function close(){
      list.hidden=true
      input.setAttribute('aria-expanded','false')
      input.removeAttribute('aria-activedescendant')
      active=-1
    }
    function highlight(index){
      const rows=$$('[role=option]',list)
      if(!rows.length)return
      active=(index+rows.length)%rows.length
      rows.forEach((el,i)=>el.classList.toggle('ga-active',i===active))
      input.setAttribute('aria-activedescendant',rows[active].id)
      rows[active].scrollIntoView({block:'nearest'})
    }
    function search(){
      const term=input.value.trim()
      results=regions.filter(v=>matchesRegion(v,term))
      list.innerHTML=results.map((v,i)=>{
        const state=existing.has(v)?'已配置':chosen.has(v)?'已选择':''
        return `<div role="option" id="ga-opt-${i}" data-index="${i}" aria-selected="${chosen.has(v)}" aria-disabled="${!!state}">
          ${v}<small>${codes[v]}</small><span>${state}</span></div>`
      }).join('')||'<div class="ga-missing" role="status">未找到匹配的国家地区</div>'
      active=-1
      input.removeAttribute('aria-activedescendant')
      input.setAttribute('aria-expanded','true')
      list.hidden=false
      list.scrollTop=0
      if(term&&results.length)highlight(0)
    }
    function paint(){
      tags.innerHTML=[...chosen].map(v=>`<button type="button" data-tag="${v}" aria-label="移除已选地区${v}">${v} ${codes[v]}<span aria-hidden="true">×</span></button>`).join('')||'<span>请从搜索结果中选择国家地区</span>'
      $('.ga-count span',root).textContent='已选 '+chosen.size+' 个地区'
      $('[data-clear]',root).disabled=!chosen.size
      changed()
    }
    function choose(i){
      const v=results[i]
      if(!v||existing.has(v)||chosen.has(v))return
      chosen.add(v)
      input.value=''
      input.focus()
      close()
      paint()
      tags.scrollTop=tags.scrollHeight
    }
    input.onfocus=input.onclick=input.oninput=search
    input.onblur=close
    input.onkeydown=e=>{
      if(e.isComposing)return
      if(e.key==='Escape'&&!list.hidden){e.preventDefault();e.stopPropagation();close()}
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){
        e.preventDefault()
        if(list.hidden)search()
        highlight(e.key==='ArrowDown'?active+1:active<0?results.length-1:active-1)
      }
      if(e.key==='Enter'){
        e.preventDefault()
        if(list.hidden)search()
        else choose(active)
      }
    }
    list.onmousedown=e=>e.preventDefault()
    list.onclick=e=>{
      const row=e.target.closest('[data-index]')
      if(row)choose(+row.dataset.index)
    }
    tags.onclick=e=>{
      const tag=e.target.closest('[data-tag]')
      if(tag){chosen.delete(tag.dataset.tag);paint()}
    }
    $('[data-clear]',root).onclick=()=>{chosen.clear();paint()}
    paint()
    return ()=>[...chosen]
  }
  const names={areas:'开放地区',allow:'开放用户'}
  const uidValues=raw=>raw.trim()?distinct(raw.split(',').map(v=>v.trim())):[]
  const uidHint='多个 UID 请用英文逗号分隔，如 820001,820002'
  const footer=(submit,back)=>`<footer><button type="button" data-back>${back}</button>
    <button type="button" class="hg-confirm" data-submit>${submit}</button></footer>`
  function manage(items,batch){
    let key='areas'
    const single=items[0]
    const heading=batch?'批量名单管理':'名单管理'
    const off=items.filter(g=>!g.on).length
    const description=batch?`<div class="ga-target"><strong>本页已选 ${items.length} 款游戏</strong>${gameNames(items)}</div>`:
      `<div class="ga-target ga-single">${info(single)}<span class="ga-state" data-on="${single.on}">${single.on?'已开启':'已关闭'}</span></div>`
    show(heading,`<div class="ga-edit">
      ${description}
      <p class="ga-hint">开放用户可跨地区访问该游戏，仍须符合原有风控规则。${off?'修改配置不会开启已关闭的游戏。':''}</p>
      <details class="ga-order">
        <summary>查看校验流程</summary>
        <p>先从已开启的游戏中筛出原有风控允许的游戏。命中全局个人或国家地区白名单可免风控。</p>
        <ol>
          <li><b>开放地区</b>从风控结果中保留不限地区或已向用户所在地区开放的游戏。</li>
          <li><b>开放用户</b>从同一份风控结果中保留已将该 UID 列为开放用户的游戏。</li>
        </ol>
        <div>两批游戏按游戏 ID 合并去重。进入游戏时按相同规则重新校验。</div>
      </details>
      <div data-lists></div><div data-add-panel hidden></div><div data-review hidden></div>
      <div data-alert role="alert" hidden></div></div>`)
    const lists=$('[data-lists]'),add=$('[data-add-panel]'),review=$('[data-review]')
    const title=$('#h5-dialog-title')
    const areas=()=>key==='areas'
    const reasonLabel=()=>areas()?'配置原因':'开放原因'
    const unit=()=>areas()?'个地区':'个 UID'
    const fmt=v=>areas()?v+' '+codes[v]:v
    const all=k=>distinct(items.flatMap(g=>g.rule[k]))
    function switchView(panel,label){
      for(const el of [lists,add,review])el.hidden=el!==panel
      title.textContent=label
      $('[data-alert]').hidden=true
      dialog.scrollTop=0
    }
    function stamp(event){
      return `${esc(event.operator)}<small>${esc(event.time)}</small>`
    }
    function showHistory(panel){
      const records=[]
      for(const g of items){
        // Reconstruct the initial lists by undoing edits, newest first.
        const imported=new Map(Object.keys(names).map(kind=>[kind,new Set(g.rule[kind])]))
        for(const event of g.rule.events){
          const {kind}=event
          if(!imported.has(kind))continue
          for(const v of event.values){
            if(kind==='areas'?!regions.includes(v):!validUID(v))continue
            if(event.action==='add')imported.get(kind).delete(v)
            else imported.get(kind).add(v)
            records.push({g,kind,event,v})
          }
        }
        for(const [kind,values] of imported)for(const v of values)records.push({g,kind,v})
      }
      records.sort((a,b)=>(b.event?.time||'').localeCompare(a.event?.time||''))
      panel.innerHTML=`<div class="ga-tools ga-log-tools">
        ${batch?`<select aria-label="选择游戏" data-game><option value="">全部已选游戏</option>
          ${items.map(g=>`<option value="${g.id}">${esc(g.name)}（${g.id}）</option>`).join('')}</select>`:''}
        <select aria-label="配置类型" data-kind><option value="">全部配置类型</option>
          ${Object.entries(names).map(([k,name])=>`<option value="${k}">${name}</option>`).join('')}</select>
        <input type="search" aria-label="搜索操作记录" placeholder="搜索国家地区中文名、国家代码或 UID">
      </div>
      <div class="ga-changes ga-log"><table><thead><tr>${batch?'<th>游戏</th>':''}<th>配置类型</th><th>国家地区 / UID</th>
        <th>操作</th><th>原因</th><th>操作人 / 操作时间</th></tr></thead><tbody></tbody></table></div>`
      const input=$('input',panel),type=$('[data-kind]',panel),game=$('[data-game]',panel)
      function draw(){
        const q=input.value.trim()
        const rows=records.filter(({g,kind,v})=>
          (!game?.value||game.value===String(g.id))&&(!type.value||type.value===kind)
          &&(kind==='areas'?matchesRegion(v,q):v.includes(q)))
        $('tbody',panel).innerHTML=rows.map(({g,kind,v,event})=>`<tr>
          ${batch?`<td>${esc(g.name)}<small>ID ${g.id}</small></td>`:''}<td>${names[kind]}</td>
          <td>${kind==='areas'?v+' '+codes[v]:v}</td>
          <td>${!event?'示例配置':event.action==='add'?'添加':'移除'}</td>
          <td class="ga-reason">${esc(event?.reason||'—')}</td><td>${event?stamp(event):'—'}</td></tr>`).join('')||
          `<tr><td colspan="${batch?6:5}" class="ga-empty">暂无匹配的操作记录</td></tr>`
        $('.ga-log',panel).scrollTop=0
      }
      draw()
      input.oninput=type.onchange=draw
      if(game)game.onchange=draw
    }
    function renderList(message=''){
      switchView(lists,heading)
      const labels={...names,history:'操作记录'}
      lists.innerHTML=`<div role="tablist" aria-label="名单管理" class="ga-tabs">
        ${Object.entries(labels).map(([k,label])=>`<button role="tab" data-tab="${k}" aria-selected="${k===key}" tabindex="${k===key?0:-1}">${label}${k==='history'?'':`<span>${all(k).length}</span>`}</button>`).join('')}
      </div><div role="tabpanel" aria-label="${labels[key]}"></div>`
      for(const tab of $$('[data-tab]',lists)){
        tab.onclick=()=>{
          if(tab.dataset.tab===key)return
          key=tab.dataset.tab
          renderList()
          $('[aria-selected=true]',lists).focus()
        }
        tab.onkeydown=e=>{
          if(!['ArrowLeft','ArrowRight'].includes(e.key))return
          e.preventDefault()
          const tabs=$$('[data-tab]',lists)
          tabs[(tabs.indexOf(tab)+(e.key==='ArrowLeft'?-1:1)+tabs.length)%tabs.length].click()
        }
      }
      const panel=$('[role=tabpanel]',lists)
      if(key==='history')return showHistory(panel)
      const counts=new Map()
      for(const g of items)for(const v of g.rule[key])counts.set(v,(counts.get(v)||0)+1)
      const values=[...counts.keys()]
      const latest=new Map()
      if(!batch)for(const e of single.rule.events){
        if(e.kind===key&&e.action==='add')for(const v of e.values)latest.set(v,e)
      }
      function metadata(v){
        if(batch)return `<td>${counts.get(v)} / ${items.length}</td>`
        const event=latest.get(v)
        return event?`<td class="ga-reason">${esc(event.reason)}</td><td>${stamp(event)}</td>`:`<td>—</td><td>示例配置<small>—</small></td>`
      }
      panel.innerHTML=`
        ${areas()?'':'<p class="ga-hint" style="margin:0 0 12px">这里只列出为游戏单独添加的 UID。全局个人白名单仅免风控，不自动加入开放用户。</p>'}
        <div class="ga-tools">
          <input type="search" aria-label="搜索${names[key]}" placeholder="${areas()?'搜索中文名或国家代码':'搜索 UID'}">
          <button class="hg-link" data-remove-many hidden></button>
          ${batch?`<button data-replace>${areas()?'覆盖开放地区':'覆盖开放用户'}</button>`:''}
          <button class="hg-confirm" data-add>添加${names[key]}</button>
        </div>
        <div class="ga-list"><table><thead><tr>
          <th><input type="checkbox" data-select-list aria-label="全选搜索结果"></th>
          ${areas()?'<th>国家地区</th><th>国家代码</th>':'<th>个人 UID</th>'}
          ${batch?'<th>已配置游戏数</th>':`<th>${reasonLabel()}</th><th>操作人 / 操作时间</th>`}<th>操作</th>
        </tr></thead><tbody></tbody></table></div>
        <div class="ga-status" role="status">${message}</div>`
      const input=$('input[type=search]',lists),body=$('tbody',lists),select=$('[data-select-list]',lists)
      const remove=$('[data-remove-many]',lists)
      const checked=()=>$$('input:checked',body).map(el=>el.value)
      function mark(){
        const n=checked().length,total=$$('input',body).length
        select.disabled=!total
        select.checked=n>0&&n===total
        select.indeterminate=n>0&&n<total
        remove.hidden=!n
        remove.textContent='移除所选（'+n+'）'
      }
      function draw(){
        const q=input.value.trim()
        const rows=values.filter(v=>areas()?matchesRegion(v,q):v.includes(q))
        body.innerHTML=rows.map(v=>`<tr><td><input type="checkbox" aria-label="选择${v}" value="${v}"></td>
          <td>${v}</td>${areas()?`<td>${codes[v]}</td>`:''}${metadata(v)}
          <td><button class="hg-link" data-remove="${v}">移除</button></td></tr>`).join('')||
          `<tr><td class="ga-empty" colspan="${5+Number(areas())-Number(batch)}">${q?'未找到匹配的记录':areas()?'不限地区，仍按全局白名单和原有风控判断。':'暂未添加开放用户'}</td></tr>`
        mark()
      }
      draw()
      input.oninput=draw
      select.onchange=()=>{$$('input',body).forEach(el=>el.checked=select.checked);mark()}
      body.onchange=mark
      body.onclick=e=>{
        const row=e.target.closest('[data-remove]')
        if(row)prepare('remove',[row.dataset.remove])
      }
      remove.onclick=()=>prepare('remove',checked())
      $('[data-add]',lists).onclick=()=>edit('add',counts)
      if(batch)$('[data-replace]',lists).onclick=()=>edit('set',counts)
    }

    function edit(op,counts){
      const replacing=op==='set'
      const restricts=areas()&&items.some(g=>!g.rule.areas.length)
      const label=(replacing?'覆盖':'添加')+names[key]
      switchView(add,label)
      add.innerHTML=`${replacing?`<p class="ga-warning">所选游戏的${names[key]}将替换为本次${areas()?'选择的地区':'输入的 UID'}。</p>`:''}
        <div class="ga-part">${areas()?countryPicker:`
          <textarea rows="4" spellcheck="false" aria-label="个人 UID" placeholder="${uidHint}"></textarea>
          <div class="ga-count"><span></span><button class="hg-link" data-clear>清空</button></div>`}
        </div>
        <label class="ga-note">${reasonLabel()}<span aria-hidden="true"> *</span><input data-reason required placeholder="请输入${reasonLabel()}" autocomplete="off"></label>
        ${footer(batch||restricts?'预览修改':'保存','返回列表')}`
      const input=$('.ga-part input,.ga-part textarea',add),reason=$('[data-reason]',add)
      const changed=()=>{$('[data-alert]').hidden=true}
      reason.oninput=changed
      let values
      if(areas()){
        const existing=new Set([...counts.keys()].filter(v=>!replacing&&counts.get(v)===items.length))
        values=bindCountries(add,existing,changed)
      }else{
        values=()=>uidValues(input.value)
        input.oninput=()=>{
          changed()
          const entries=values()
          $('.ga-count span',add).textContent=entries.every(validUID)?'已输入 '+entries.length+' 个 UID，自动去重':uidHint
          $('[data-clear]',add).disabled=!input.value
        }
        $('[data-clear]',add).onclick=()=>{input.value='';input.oninput();input.focus()}
        input.oninput()
      }
      $('[data-back]',add).onclick=()=>switchView(lists,heading)
      $('[data-submit]',add).onclick=()=>{
        const entries=values()
        if(areas()&&input.value.trim())return error('请从搜索结果中选择国家地区，或清空搜索词',input)
        if(!entries.length)return error(areas()?'请先选择国家地区':'请输入 UID',input)
        if(!areas()){
          if(!entries.every(validUID))return error('UID 须为正整数。'+uidHint,input)
        }
        if(!reason.value.trim())return error('请输入'+reasonLabel(),reason)
        prepare(op,entries,reason.value.trim())
      }
    }
    function prepare(op,values,reason=''){
      const changes=new Map()
      const selected=new Set(values)
      for(const g of items){
        const prev=g.rule[key]
        const next=op==='set'?[...values]:op==='add'?distinct([...prev,...values]):prev.filter(v=>!selected.has(v))
        const added=next.filter(v=>!prev.includes(v)),removed=prev.filter(v=>!next.includes(v))
        if(!added.length&&!removed.length)continue
        const rule={...g.rule,[key]:next,events:[]}
        if(added.length)rule.events.push({kind:key,action:'add',values:added,reason})
        if(removed.length)rule.events.push({kind:key,action:'remove',values:removed,reason:op==='set'?'覆盖配置 · '+reason:''})
        changes.set(g.id,{rule})
      }
      if(!changes.size)return error('配置没有变化，请检查输入内容')
      const verb={add:'添加',set:'覆盖',remove:'移除'}[op]
      const save=()=>{
        const mode=document.body.dataset.businessView
        const operator=mode&&mode!=='HQ'?mode:'平台运营 OP'
        const time=now()
        const updates=new Map()
        for(const [id,{rule}] of changes){
          const events=rule.events.map(e=>({...e,operator,time}))
          updates.set(id,{rule:{...rule,events:events.concat(byId.get(id).rule.events)}})
        }
        commit(updates,`已更新 ${updates.size} 款游戏的${names[key]}`,renderList)
      }
      const changedGames=items.filter(g=>changes.has(g.id))
      const updated=g=>changes.get(g.id).rule[key]
      const beforeCount=areas()?changedGames.filter(g=>!g.rule.areas.length).length:0
      const afterCount=areas()?changedGames.filter(g=>!updated(g).length).length:0
      if(!batch&&op==='add'&&!beforeCount)return save()
      const previous=title.textContent
      const removalHint=areas()?'若仍有其他开放地区，已移除地区的用户须同时符合开放用户和原有风控条件才可访问。':
        '移除后，用户须符合开放地区和原有风控规则。全局个人白名单不受影响。'
      const describe=values=>areas()?areaScope(values):values.length+' 人'
      switchView(review,'确认'+verb+names[key])
      review.innerHTML=`<div class="ga-review"><strong>${names[key]}</strong><span>${verb} · ${values.length} ${unit()}</span>
        <div>${values.map(fmt).join(areas()?'、':',')}</div>${reason?`<div>${reasonLabel()}　${esc(reason)}</div>`:''}</div>
        ${batch?`<p>已选 ${items.length} 款游戏，将修改 <b>${changes.size}</b> 款，其他游戏保持不变。</p>`:''}
        ${op==='remove'&&afterCount<changes.size?`<p class="ga-hint">${removalHint}</p>`:''}
        ${afterCount?`<p class="ga-warning">${afterCount} 款游戏将恢复为不限地区，仍按全局白名单和原有风控判断。</p>`:''}
        ${beforeCount?`<p class="ga-warning">${beforeCount} 款游戏将从不限地区改为仅向所选地区开放。跨地区访问须同时符合开放用户和原有风控条件。</p>`:''}
        <div class="ga-changes"><table><thead><tr><th>游戏</th><th>修改前</th><th>修改后</th></tr></thead><tbody>
        ${changedGames.map(g=>`<tr><td>${g.name}（${g.id}）</td><td>${describe(g.rule[key])}</td><td>${describe(updated(g))}</td></tr>`).join('')}
        </tbody></table></div>${footer(op==='remove'?'确认移除':'确认保存',op==='remove'?'返回列表':'返回修改')}`
      $('[data-back]',review).onclick=()=>switchView(op==='remove'?lists:add,previous)
      $('[data-submit]',review).onclick=save
      $('[data-back]',review).focus({preventScroll:true})
    }
    renderList()
  }
  return {regions,checkAll,checkbox,filter,scope,bindPage,handle}
}
