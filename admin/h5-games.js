// 2026-12-28 正式服游戏列表快照。游戏开关仅在本地会话生效，用户、流水与榜单为模拟数据。
(() => {
  const catalog = [
    [1206,'KabulGrid','🧩','2026-12-17 21:41:44','2026-12-17 20:58:50'],
    [1169,'MrRich','🎩','--','2026-12-19 17:42:21'],
    [1164,'ShiningPrincess','👑','--','2026-12-19 17:50:47'],
    [114,'深海宝藏','🐠','--','--'],
    [1127,'OceanSlot','🌊','2026-12-22 18:29:46','2026-12-22 14:29:58'],
    [111,'幸运宝石','💎','--','--'],
    [112,'三叶草','🍀','--','2026-12-20 15:17:30'],
    [113,'急速竞技','🏎️','--','2026-12-21 23:24:22'],
    [101,'红运七','🎰','--','2026-12-19 17:52:05'],
    [102,'转盘2','🎯','--','2026-12-19 17:34:34'],
    [103,'水果奇缘','🍒','--','--'],
    [104,'皇家轮盘 3D','🎡','--','2026-12-19 12:10:06'],
    [105,'三把椅子 3D','🪑','--','2026-12-19 12:12:31'],
    [106,'足球冠军','⚽','--','2026-12-19 12:12:23'],
    [107,'幸运777','🎰','--','2026-12-19 17:52:47'],
    [108,'麻将','🀄','--','2026-12-19 12:12:42'],
    [109,'小猴摩天轮','🐵','2026-12-23 17:32:27','2026-12-20 15:04:46'],
    [110,'狮子摩天轮','🦁','--','2026-12-19 14:07:06'],
    [1158,'Delicious','🍰','--','2026-12-16 15:46:40'],
    [1068,'GreedyLion','🦁','2026-12-21 15:06:45','2026-12-19 12:19:36'],
    [1062,'GreedyPlus','🍖','2026-12-23 15:48:10','2026-12-21 23:28:20'],
    [1066,'GreedyForest','🌲','--','2026-12-19 14:13:55'],
    [1048,'GreedyPro','🍗','--','2026-12-19 12:12:02'],
    [1075,'Greedy King','👑','2026-12-20 14:43:12','2026-12-19 12:22:48'],
    [1183,'SwimsuitParty','🏖️','--','2026-12-19 12:12:12'],
    [1131,'ChickenRun','🐥','2026-12-24 21:27:48','2026-12-19 14:04:58'],
    [1067,'BigEater','🍔','--','2026-12-19 12:20:21'],
    [1200,'GreedyFeast2','🍱','--','2026-12-19 12:07:18'],
    [1196,'GreedyGems','💎','--','2026-12-19 12:05:06'],
    [1195,'GreedyFeast','🍖','--','2026-12-19 12:07:29'],
    [1188,'JackpotSlots','🎰','--','2026-12-19 12:19:59'],
    [1187,'FoodParty2','🍕','--','2026-12-19 12:10:21'],
    [1181,'RocketStar2','🚀','2026-12-24 21:27:54','2026-12-19 12:20:42'],
    [1177,'JungleHunt','🌴','--','--'],
    [1175,'PirateKing','🏴‍☠️','--','2026-12-20 15:01:08'],
    [1145,'FortuneLucky','🪙','--','2026-12-19 12:22:16'],
    [1096,'GlacierEra','🧊','--','2026-12-19 12:10:54'],
    [1095,'HideOrSeek','🫣','--','2026-12-19 12:05:24'],
    [1042,'PyramidSlots','🏜️','--','2026-12-19 12:10:46'],
    [1018,'HorseRacing2','🏇','--','2026-12-19 12:26:18'],
    [2109,'Kano','🛶','--','--'],
    [2097,'LudoParty','🎲','--','--'],
    [2079,'Baloot2','🃏','--','--'],
    [2062,'DaggerKing','🗡️','--','--'],
    [2056,'MelonMerge','🍉','--','--'],
    [2051,'Jackaroo','🎲','--','--'],
    [2046,'Carrom2','🎱','--','--'],
    [2035,'MinerBrawl','⛏️','--','--'],
    [1115,'CrashStar','🌠','--','2026-12-19 12:26:27'],
    [1118,'SuperAce','🂡','2026-12-21 17:18:31','2026-12-21 23:29:50'],
    [1119,'GreedyLion3','🦁','--','2026-12-19 12:09:06'],
    [1143,'SweetBangBang','🍬','--','2026-12-19 12:20:11'],
    [1163,'FortuneRabbit','🐰','2026-12-22 14:27:56','2026-12-22 14:23:21'],
    [1027,'LavaSlot','🌋','--','2026-12-19 12:09:42'],
    [1053,'MagicSlot','🎩','--','2026-12-19 17:46:35'],
    [1097,'RouletteStar','🎡','--','--'],
    [1100,'MahjongSlot','🀄','2026-12-28 13:43:28','2026-12-21 23:26:54'],
    [1103,'TigerSlot','🐯','--','--'],
    [1166,'夺金之王','🏆','--','2026-09-28 18:04:11'],
    [1186,'足球俱乐部','⚽','--','2026-12-19 12:11:53'],
    [1170,'疯狂奖池','💰','--','2026-12-21 10:16:47'],
    [1146,'奥林匹斯','⚡','--','--'],
    [1142,'幸运宝石','💎','--','2026-12-20 15:18:07'],
    [1130,'皇家捕鱼','🐠','--','2026-12-19 12:26:40'],
    [1126,'极速赛车','🏎️','--','2026-12-19 12:04:53'],
    [1107,'埃及艳后','👑','--','2026-12-20 14:54:43'],
    [1083,'疯狂水果','🍒','2026-12-22 20:58:21','2026-12-20 14:54:40'],
    [1078,'摩尔之星','🌟','2026-12-24 21:28:18','2026-12-19 12:23:04'],
    [1070,'幸运77','🎰','--','--'],
    [1046,'超级777','🎰','2026-12-24 14:17:36','2026-12-19 14:15:13'],
    [1043,'赏金赛车','🏎️','--','--'],
    [1184,'足球普利可','⚽','--','2026-12-19 12:12:54'],
    [1084,'龙虎斗','🐉','--','--'],
    [1080,'百家乐','🃏','--','2026-12-19 12:10:34'],
    [1061,'三张牌','🃏','--','--'],
    [1044,'赏金足球','⚽','--','--'],
    [1098,'777','🎰','--','--'],
    [1022,'捕鱼达人','🐟','--','--'],
    [1135,'猫咪乐园','🐱','--','2026-12-21 10:14:12']
  ]
  const levels = ['审核','普通','敏感']
  const platforms = ['百顺','Ys']
  const algorithms = ['本地算法','百顺算法','百顺Pro算法']
  const transactions = ['注册赠送','游戏试玩扣除','过期扣除','积分兑换游戏币','房间贡献奖励获得','BigWin King榜单奖励','房间火箭奖励获得','充值活动奖励','动态活动奖励','新用户邀请活动奖励','代理积分赛奖励','Money Rain每日返还奖励']
  const sources = ['爱的宣言','砸蛋','奇遇森林','百顺游戏','房间贡献奖励','BigWin King游戏日榜','房间火箭奖励','Ys游戏','充值活动','动态活动','新用户邀请活动','代理积分赛','Money Rain每日返还']
  const pad = v => String(v).padStart(2,'0')
  const adminTime = (ago=0) => new Date(Date.now()+(5-24*ago)*3600000).toISOString()
  const date = (ago=0) => adminTime(ago).slice(0,10)
  const now = () => adminTime().slice(0,19).replace('T',' ')
  const reviewIds = new Set([2109,2097,2079,2062,2056,2051,2046,2035])
  const normalIds = new Set([1130,1078,1184,1022])
  const games = catalog.map(([id,name,icon,opened,closed]) => ({
    id,name,icon,opened,closed,
    platform:id>=101 && id<=114 ? 'Ys' : '百顺',
    level:reviewIds.has(id)?'审核':normalIds.has(id)?'普通':'敏感',
    on:closed==='--'||opened>closed
  }))
  const gameById = new Map(games.map(g=>[g.id,g]))
  const users = 'Mina Rafi Layla Zara Ayaan Noah Amir Yuna Ivy Luna Omar Sara Leo Nora Adam Eden Aria Kai'.split(' ')
    .map((name,i)=>({uid:String(820001+i),name}))
  const gifts = [[1481,'Sail Firework','🎆',1000],[1502,'Lucky Rose','🌹',100],[1519,'Star Box','🎁',500],[1550,'Crown','👑',2000]]
  const sequence = (length,fn) => Array.from({length},(_,i)=>fn(i))
  const stamp = (i,ago=0) => date(ago)+' '+[8+Math.floor(i/3600),Math.floor(i/60)%60,i%60].map(pad).join(':')
  // 同一批示例局生成各游戏流水、平台账变、两种盈利榜及用户明细。
  const balances = new Map(users.map(u=>[u.uid,10000000]))
  const rounds = [], ledger = []
  for (const ago of [1,0]) {
    sequence(12,r=>games.forEach((game,i)=>{
      const user = users[(i*7+r*5+ago)%users.length]
      const bet = [200,500,1000,2500,5000][(i+r)%5]
      const odds = [0,0.1,0.5,2,0,3,1.5][(i*3+r*2+ago)%7]
      const win = bet*odds, number = 30001+rounds.length
      const time = stamp((r*games.length+i)*30,ago)
      const record = {user,game,bet,win,odds,number,time,status:win>bet?'赢':'输'}
      for (const delta of [-bet,win].filter(Boolean)) {
        const balance = balances.get(user.uid)+delta
        balances.set(user.uid,balance)
        const id = 45001+ledger.length
        ledger.push({...record,id,delta,balance,flow:game.platform==='百顺'?'BaiShun游戏':'Ys游戏',change:delta>0?'增加':'减少'})
      }
      rounds.push({...record,balance:balances.get(user.uid)})
    }))
  }
  rounds.reverse()
  ledger.reverse()
  const coins = sequence(transactions.length*14,i=>{
    const k=i%transactions.length, batch=Math.floor(i/transactions.length)
    const source=k===1 ? sources[[0,1,2,3,7][batch%5]] : k<4 ? '' : sources[k>=7?k+1:k]
    const amount=[5000,-200,-500,300,1500,500,1200,900,1000,300,1200,3000][k]
    const user=users[(batch+k)%users.length]
    return {user,channel:'gh0000'+(1+users.indexOf(user)%3),type:transactions[k],source,amount,
      balance:k===0?amount:5000+amount,expires:k===2?'已过期':'永久',time:stamp(i*165,batch<3?1:0),
      note:k===0?'用户注册送体验金':transactions[k]}
  }).reverse()
  const sends = sequence(124,i=>{
    const [id,name,icon,unit]=gifts[i%4], qty=[1,2,5,10,3][i%5]
    const multiple=[0,0.5,1,2,0,5,0][i%7],bet=unit*qty
    return {id,name,icon,qty,bet,multiple,win:bet*multiple,user:users[(i*5+Math.floor(i/9))%users.length],
      algorithm:algorithms[i%3],time:stamp(i*260,i<24?1:0),recipient:830001+i%14}
  }).reverse()

  const paths = {
    list:'/baiSunPlay/gameList',games:'/baiSunPlay/gameProfitRanking',users:'/baiSunPlay/userProfitRank',
    ledger:'/baiSunPlay/gameRevenue',coins:'/H5gameManage/gameTrialGold',
    sends:'/H5gameManage/luckyGiftRecord',profit:'/H5gameManage/luckyGiftProfit'
  }
  const titles = {list:'游戏列表',games:'百顺游戏盈利排行',users:'用户盈利排行榜',ledger:'游戏流水记录',
    coins:'游戏币流水',sends:'幸运礼物参与记录',profit:'幸运礼物盈利排序'}
  const recordPath = id => '/bai/list/1?game_id='+id
  const nav = document.createElement('details')
  nav.id='h5-nav'
  const link = (path,title) => `<button type="button" class="navBtn" data-h5="${path}">${title}</button>`
  const links = keys => keys.map(k=>link(paths[k],titles[k])).join('')
  nav.innerHTML = `<summary>H5游戏管理</summary>
    <details open><summary>百顺游戏管理</summary>
      ${links(['users','games','list','ledger'])}
    </details>${links(['coins','sends','profit'])}`
  document.querySelector('.nav [data-view="dashboard"]').after(nav)
  const entries=[...nav.querySelectorAll('button')]
  const section = document.createElement('section')
  section.className='view h5-admin'
  section.id='view-h5-games'
  document.querySelector('.content').append(section)
  const dialog=document.createElement('dialog')
  dialog.className='h5-admin h5-dialog'
  dialog.setAttribute('aria-labelledby','h5-dialog-title')
  document.body.append(dialog)
  let current,game,query,page,size,result
  const snapshots = new Map()
  const goto = path => {
    if(location.hash==='#'+path) route()
    else location.hash=path
  }
  nav.onclick=e=>{
    const el=e.target.closest('[data-h5]')
    if(el) goto(el.dataset.h5)
  }
  function route(){
    const path=location.hash.slice(1)
    const key=Object.keys(paths).find(k=>paths[k]===path)
    const selected=path.startsWith('/bai/list/1?') && gameById.get(Number(new URLSearchParams(path.split('?')[1]).get('game_id')))
    if(!key&&!selected){
      if(section.classList.contains('active')&&!location.hash) document.querySelector('[data-invitation-statistics]').click()
      return
    }
    if(dialog.open) dialog.close()
    current=key||'record'
    game=selected||null
    const title=game ? game.name+' · 用户流水' : titles[key]
    const parts=['H5游戏管理']
    if(!['coins','sends','profit'].includes(key)) parts.push('百顺游戏管理')
    if(game) parts.push(titles.list)
    parts.push(title)
    document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v===section))
    document.body.classList.remove('invitation-statistics-active')
    document.getElementById('topTitle').textContent=title
    document.getElementById('topSubtitle').textContent=parts.join(' / ')
    document.title='业务运营后台 · '+title
    const active=entries.find(el=>el.dataset.h5===(game?paths.list:path))
    document.querySelectorAll('.navBtn').forEach(b=>b.classList.toggle('active',b===active))
    nav.open=true
    active.closest('details').open=true
    const sidebar=nav.parentElement
    sidebar.scrollTop=0
    if(active.getBoundingClientRect().bottom>sidebar.getBoundingClientRect().bottom)active.scrollIntoView({block:'nearest'})
    window.scrollTo(0,0)
    const saved=snapshots.get(path)
    size=saved?.size||10
    page=saved?.page||1
    query=saved?.query||{}
    renderPage()
  }
  new MutationObserver(()=>{
    if(section.classList.contains('active'))return
    if(dialog.open)dialog.close()
    if(Object.values(paths).includes(location.hash.slice(1))||location.hash.startsWith('#/bai/list/1?')){
      history.replaceState(history.state,'',location.href.split('#')[0])
      if(document.title.startsWith('业务运营后台 · ')) document.title='业务运营后台'
    }
  }).observe(section,{attributes:true,attributeFilter:['class']})

  const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  const access = createGameAccess({games,users,section,dialog,show,refresh,toast,esc,now,info})
  const period = [['from','开始时间',null,'00:00:00'],['to','结束时间',null,'23:59:59']]
  const platform=['platform','游戏类型',platforms]
  const uid=['uid','用户ID'],userUid=['uid','用户UID'],gid=['gid','游戏ID']
  const sort=['order','盈利排序',['盈利正序','盈利倒序'],'盈利正序']
  const fields={
    list:[gid,platform,['name','游戏名称'],['shown','是否显示',['否','是']],['level','访问级别',levels],['region','地区',access.regions],['uid','UID']],
    record:[uid,...period,['status','游戏状态',['赢','输']]],
    games:[platform,...period],
    users:[userUid,platform,sort,...period],
    ledger:[userUid,gid,['number','游戏局号'],['amount','金币'],['flow','游戏平台流水类型',['BaiShun游戏','Ys游戏']],['change','账变类型',['增加','减少']],['from','结算开始时间',null],['to','结算结束时间',null]],
    coins:[['uid','UID'],['channel','渠道'],['type','交易类型',transactions,'注册赠送'],['source','游戏类型',sources],...period],
    sends:[uid,['algorithm','算法',algorithms],['order','倍率排序',['升序','倒序']],...period],
    profit:[uid,sort,['algorithm','算法',['全部',...algorithms],'全部'],...period]
  }
  function field([key,label,options,initial]){
    const isTime=options===null
    const value=query[key]??(isTime&&initial?date()+'T'+initial:initial||'')
    const control=options
      ? `<select name="${key}">${initial&&key!=='type'?'':`<option value="">请选择${key==='flow'?'流水类型':label}</option>`}${options.map(o=>`<option${value===o?' selected':''}>${o}</option>`).join('')}</select>`
      : `<input name="${key}" type="${isTime?'datetime-local':'text'}" ${isTime?'step="1"':''} value="${esc(value)}" placeholder="请输入${label}">`
    return `<label><span>${label}</span>${control}</label>`
  }
  function renderPage(){
    const trail=document.getElementById('topSubtitle').textContent.split(' / ').map((title,i,parts)=>{
      if(i===parts.length-1)return `<strong>${title}</strong>`
      if(title===titles.list)return `<a href="#${paths.list}">${title}</a>`
      return `<span>${title}</span>`
    })
    section.classList.toggle('hg-list',current==='list')
    section.innerHTML=`<div class="hg-path">${trail.join('<i>/</i>')}</div><div class="hg-summary"></div>
      <form class="hg-box" autocomplete="off">${fields[current].map(field).join('')}
        <div class="hg-buttons"><button type="submit"><i></i>搜索</button>
        <button type="button" data-op="reset">↺ 重置</button>
        ${current==='games'?'<button type="button" data-op="export">导出</button>':''}</div>
      </form><div class="hg-box hg-results"></div>`
    section.querySelector('form').onsubmit=e=>{e.preventDefault();apply(true)}
    apply(false)
  }
  const fmt=n=>Number(n).toLocaleString('en-US')
  const colors=['#914131','#8343a0','#aa6735','#5364bd','#1676a4','#057a81','#8358ba','#248451']
  function info(item,kind='游戏',tail=''){
    return `<div class="hg-info"><span aria-hidden="true" style="--tile:${colors[item.id%8]}">${item.icon}</span><div>${kind}ID:${item.id}<br><span class="hg-name-label">名称:</span>${item.name}${tail}</div></div>`
  }
  function account(u){
    return `<div class="hg-info hg-user"><span aria-hidden="true" style="--tile:${colors[u.uid%8]}">${u.name[0]}</span><div>${current==='coins'?'ID':'UID'}:${u.uid}<br>${current==='record'?'昵称':'名称'}:${u.name}</div></div>`
  }
  const button=(action,id,text)=>`<button class="hg-link" type="button" data-op="${action}" data-id="${id}">${text}</button>`
  const sum=(rows,key)=>rows.reduce((s,r)=>s+r[key],0)
  const count=rows=>new Set(rows.map(r=>r.user.uid)).size
  function group(rows,key){
    const map=new Map()
    for(const r of rows){
      if(!map.has(r[key]))map.set(r[key],[])
      map.get(r[key]).push(r)
    }
    return Array.from(map,([entity,items])=>{
      const bet=sum(items,'bet'),win=sum(items,'win')
      return {entity,items,bet,win,profit:win-bet}
    })
  }
  function filterRows(rows){
    const q=query
    const start=q.from?.replace('T',' '),end=q.to?.replace('T',' ')
    return rows.filter(r=>(!q.uid||r.user.uid===q.uid)
      &&(!start||r.time>=start)&&(!end||r.time<=end)
      &&(!q.gid||String(r.game.id)===q.gid)
      &&(!q.number||String(r.number)===q.number)
      &&(!q.amount||Math.abs(r.delta)===Number(q.amount))
      &&(!q.platform||r.game.platform===q.platform)
      &&(!q.algorithm||q.algorithm==='全部'||q.algorithm===r.algorithm)
      &&['flow','change','channel','type','source','status'].every(k=>!q[k]||q[k]===r[k]))
  }
  function report(){
    const q=query
    let stats=[],headers,rows,values,csv
    if(current==='list'){
      headers=[access.checkAll,'游戏信息','状态','开放范围','最近开启时间','最近关闭时间','操作']
      rows=games.filter(g=>(!q.gid||String(g.id)===q.gid)&&(!q.platform||g.platform===q.platform)
        &&(!q.name||g.name.toLowerCase().includes(q.name.toLowerCase()))&&(!q.shown||g.on===(q.shown==='是'))&&(!q.level||g.level===q.level))
      rows=access.filter(rows,q)
      values=g=>[access.checkbox(g),info(g),`<button type="button" role="switch" aria-checked="${g.on}" aria-label="${g.name} ${g.id} 状态" data-op="switch" data-id="${g.id}"></button>`,
        access.scope(g),g.opened,g.closed,`<div class="hg-links">${button('manage',g.id,'名单管理')}${button('record',g.id,'查看此流水记录')}</div>`]
    } else if(current==='record'){
      rows=filterRows(rounds.filter(r=>r.game===game))
      const bet=sum(rows,'bet'),win=sum(rows,'win')
      stats=[['游戏ID',game.id],['游戏名称',game.name],['扣除总游戏币',fmt(bet)],['得到总游戏币',fmt(win)],['净收益',fmt(bet-win)],['参与总人数',count(rows)]]
      headers=['用户信息','扣除游戏币','得到游戏币','剩余游戏币','游戏记录ID','中奖赔率','游戏状态','创建时间']
      values=r=>[account(r.user),r.bet,r.win,r.balance,'DEMO'+r.number,r.odds,r.status,r.time]
    } else if(current==='games'){
      rows=group(filterRows(rounds),'game').sort((a,b)=>a.profit-b.profit)
      headers=['日期','游戏信息','游戏人数','消耗金币','获奖总量','平台盈利金币数']
      const dates=[q.from,q.to].map(d=>d?d.replace('T',' '):'不限').join(' ~ ')
      csv=r=>[dates,'游戏ID:'+r.entity.id+' 名称:'+r.entity.name,count(r.items),r.bet,r.win,-r.profit]
      values=r=>[dates,info(r.entity),...csv(r).slice(2)]
    } else if(current==='users'||current==='profit'){
      const isGame=current==='users'
      const data=filterRows(isGame?rounds:sends)
      if(isGame){
        const bet=sum(data,'bet'),win=sum(data,'win')
        stats=[['总下注金币',fmt(bet)],['总中奖金币',fmt(win)],['平台净收益',fmt(bet-win)]]
      }
      rows=group(data,'user').sort((a,b)=>(a.profit-b.profit)*(q.order==='盈利倒序'?-1:1))
      headers=isGame?['用户信息','下注总金币','中奖总金币','盈利金币','操作']:['用户信息','总送礼金币','获奖金币','用户盈利']
      values=r=>[account(r.entity),r.bet,r.win,r.profit,...(isGame?[button('detail',r.entity.uid,'详情')]:[])]
    } else if(current==='ledger'){
      rows=filterRows(ledger)
      headers=['流水ID','用户信息','游戏信息','流水号','游戏局号','账变类型','变动金币','剩余金币数','备注','结算时间','创建时间']
      values=r=>[r.id,account(r.user),info(r.game,'游戏','<br>流水类型:'+r.flow),'DEMO-'+r.id,r.number,r.change,
        r.delta,r.balance,`${r.change}金币：${Math.abs(r.delta)}，剩余金币：${r.balance}`,r.time,r.time]
    } else if(current==='coins'){
      rows=filterRows(coins)
      stats=[['总人数',count(rows)],['总金额',fmt(sum(rows,'amount'))]]
      headers=['用户信息','注册渠道','交易类型','变动金额','变动后余额','有效期','关联游戏','交易时间','备注']
      values=r=>[account(r.user),r.channel,r.type,r.amount,r.balance,r.expires,r.source||'--',r.time,r.note]
    } else {
      rows=filterRows(sends)
      if(q.order)rows.sort((a,b)=>(a.multiple-b.multiple)*(q.order==='升序'?1:-1))
      const bet=sum(rows,'bet'),win=sum(rows,'win')
      stats=[['赠送总金币',fmt(bet)],['中奖总金币',fmt(win)],['中奖比例',(bet?win/bet*100:0).toFixed(2)+'%']]
      headers=['用户信息','礼物信息','礼物数量','赠送金币','中奖金币','倍率','算法','赠送时间','操作']
      values=(r,i)=>[account(r.user),info(r,'礼物'),r.qty,r.bet,r.win,r.multiple,r.algorithm,r.time,button('receive',i,'查看接收用户')]
    }
    return {stats,headers,rows,values,csv}
  }
  function apply(resetPage){
    const q=Object.fromEntries(new FormData(section.querySelector('form')))
    for(const k in q)q[k]=q[k].trim()
    for(const k of ['from','to'])if(q[k]?.length===16)q[k]+=':00'
    if(current==='list'&&q.uid&&!/^[1-9]\d*$/.test(q.uid)){toast('请输入有效的数字 UID');return false}
    if(q.from&&q.to&&q.from>q.to){toast('结束时间不能早于开始时间');return false}
    query=q
    if(resetPage)page=1
    refresh()
    return true
  }
  function refresh(){
    result=report()
    section.querySelector('.hg-summary').innerHTML=result.stats.map(([name,v])=>`<div>${name}<b>${v}</b></div>`).join('')
    page=draw(section.querySelector('.hg-results'),result,page,size,current!=='games')
    if(current==='list')access.bindPage()
    snapshots.set(location.hash.slice(1),{page,size,query})
  }
  function draw(el,model,p,n,paged=true){
    const {headers,rows,values}=model
    const max=Math.max(1,Math.ceil(rows.length/n))
    p=Math.max(1,Math.min(p,max))
    const start=paged?(p-1)*n:0
    const slice=paged?rows.slice(start,start+n):rows
    const buttons=[]
    for(let i=1;i<=max;i++){
      if(max>7&&i>1&&i<max&&Math.abs(i-p)>2&&!(p<4&&i<=6)&&!(p>max-3&&i>=max-5)){
        if(buttons.at(-1)!=='…')buttons.push('…')
      }else buttons.push(`<button data-page="${i}" ${p===i?'aria-current="page"':''}>${i}</button>`)
    }
    el.innerHTML=`<div class="hg-scroll" tabindex="0"><table class="${headers.at(-1)==='操作'?'hg-actions':''}"><thead><tr>${headers.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
      <tbody>${slice.map((r,i)=>`<tr>${values(r,start+i).map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')||`<tr><td class="hg-empty" colspan="${headers.length}">暂无数据</td></tr>`}</tbody></table></div>
      ${paged?`<div class="hg-pages"><span>共 ${rows.length} 条</span>
        <select aria-label="每页条数">${[10,25,50,100].map(v=>`<option value="${v}" ${n===v?'selected':''}>${v}条/页</option>`).join('')}</select>
        <button data-page="${p-1}" aria-label="上一页" ${p===1?'disabled':''}>‹</button>${buttons.join('')}
        <button data-page="${p+1}" aria-label="下一页" ${p===max?'disabled':''}>›</button>
        <label>前往 <input type="number" aria-label="前往页" min="1" max="${max}" value="${p}"> 页</label></div>`:''}`
    const pages=el.querySelector('.hg-pages')
    if(pages){
      const change=(next,limit=n)=>{
        if(el.closest('dialog'))draw(el,model,next,limit)
        else{page=next;size=limit;refresh()}
      }
      pages.onclick=e=>{if(e.target.dataset.page)change(+e.target.dataset.page)}
      pages.querySelector('select').onchange=e=>change(1,+e.target.value)
      const jump=pages.querySelector('input')
      jump.onchange=()=>change(Math.trunc(+jump.value)||p)
      jump.onkeydown=e=>{if(e.key==='Enter')jump.blur()}
    }
    return p
  }
  function show(title,html,small=false){
    dialog.classList.toggle('hg-small',small)
    dialog.innerHTML=`<header><strong id="h5-dialog-title">${title}</strong><button type="button" aria-label="关闭此对话框" data-dismiss>×</button></header>${html}`
    dialog.showModal()
  }
  dialog.onclick=e=>{
    if(e.target.closest('[data-dismiss]'))dialog.close()
    if(e.target===dialog){
      const box=dialog.getBoundingClientRect()
      if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom) dialog.close()
    }
  }
  function exportRanking(){
    if(!apply(false))return
    if(!result.rows.length)return toast('暂无可导出的数据')
    const csv=[result.headers,...result.rows.map(result.csv)].map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv;charset=utf-8'}))
    a.download=titles.games+'-'+date()+'.csv'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  section.onclick=e=>{
    const el=e.target.closest('[data-op]')
    if(!el)return
    const {op,id}=el.dataset
    if(op==='reset'){query={};page=1;renderPage()}
    if(op==='export')exportRanking()
    if(op==='record')goto(recordPath(id))
    if(current==='list')access.handle(op,id)
    if(op==='detail'){
      const row=result.rows.find(r=>r.entity.uid===id)
      show('详情','<div class="hg-detail"></div>')
      draw(dialog.querySelector('.hg-detail'),{
        headers:['游戏信息','下注金币','中奖金币','盈利金币'],
        rows:group(row.items,'game'),values:r=>[info(r.entity),r.bet,r.win,r.profit]
      },1,10)
    }
    if(op==='receive'){
      show('接收用户','<div class="hg-detail"></div>')
      draw(dialog.querySelector('.hg-detail'),{
        headers:['用户UID','赠送金币','中奖金币'],rows:[result.rows[+id]],
        values:r=>[r.recipient,fmt(r.bet),fmt(r.win)]
      },1,10,false)
    }
  }
  window.addEventListener('hashchange',route)
  route()
})()
