// Gift management for the local admin demo. No requests to the admin service.
(() => {
  'use strict';
  const $=(s,root=document)=>root.querySelector(s);
  const all=(s,root=document)=>Array.from(root.querySelectorAll(s));
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const el=(tag,cls,host=document.body)=>{const n=document.createElement(tag);n.className=cls;host.append(n);return n};
  const langs=['简体','繁体','英文','阿拉伯语','波斯语','泰语','土耳其语','西班牙语','印尼语'];
  const paths={groups:'#/gift/groupList',gifts:'#/gift/list'};
  const titles={groups:'礼物分类管理',gifts:'礼物库管理'};
  const nav=el('details','gift-nav',$('.nav'));
  $('#placement-nav').before(nav);
  nav.innerHTML='<summary>礼物管理</summary>'+Object.keys(paths).map(k=>`<button class="navBtn" data-gift="${k}">${titles[k]}</button>`).join('');
  const view=el('section','view pm-ad gift-view pa-groups',$('.content'));
  view.id='view-gifts';
  const editor=el('dialog','pm-ad gift-editor'),popup=el('dialog','pm-ad gift-popup');
  for(const d of [editor,popup])d.setAttribute('aria-labelledby',d===editor?'gift-heading':'gift-secondary');
  const btn=(act,text,cls='',attr='')=>`<button type="button" data-g="${act}" class="${cls}" ${attr}>${text}</button>`;
  const input=(key,value,label,attr='')=>`<input name="${key}" aria-label="${label}" value="${esc(value)}" placeholder="请输入${label}" ${attr}>`;
  const select=(key,v,label,items,hint='')=>`<select aria-label="${label}" name="${key}">${hint?`<option value="">${hint}</option>`:''}${items.map(item=>{
    const [id,text]=Array.isArray(item)?item:[item,item];
    return `<option value="${esc(id)}" ${String(id)===String(v)?'selected':''}>${esc(text)}</option>`;
  }).join('')}</select>`;
  const time=()=>new Date(Date.now()+18000000).toISOString().slice(0,19).replace('T',' ');
  const tagFiles=['周星','幸运礼物-金','幸运礼物','活动','绑关系-女','绑关系-不区分','绑关系-男','vip'];
  const originalTags=tagFiles.map(name=>'gift-assets/tags/tag='+name+'.png');
  const tagTitle=src=>tagFiles[originalTags.indexOf(src)]||'';
  const groups=[
    [2,'热门',1000,1,'熱門','Popular'],[20,'Event',999,1],[15,'幸运',999,1,'幸運','Lucky'],
    [5,'花环',999,0,'花環'],[16,'LuckyPro',998,1],[4,'绑关系',997,1,'','CP'],
    [6,'陪伴礼盒',997,0,'陪伴禮盒'],[3,'趣味',997,0,'趣味'],[7,'官宣',995],[13,'魔法',98],
    [19,'测试',90],[14,'隐藏',80],[10,'专属',70],[9,'游戏专用',60],[8,'仪式',50],[1,'关系',40]
  ].map(([id,n0,weight,on,n1='',n2=''])=>({id,n0,n1,n2,weight,on:!!on,media:{},jump:'不跳转',created:'2025-03-13 10:12:48',updated:'2026-12-03 09:45:38'}));
  const defaults={weight:0,unlock:'未锁定',motion:'关闭',position:'全屏拉伸充满',type:'普通',hide:'否',multi:'否',people:'否',combo:'否',collapse:'是',on:false};
  const gifts=[
    [1510,'Lion Rocket',700000,'lion.png',[2],0],
    [1509,"Prince's Vow",200000,'rose6.webp',[4],6],
    [1508,'Beloved Yacht',100000,'rose5.webp',[4,20],5],
    [1507,'Blossom Romance',50000,'rose0.webp',[4],4],
    [1505,'Ramadan Box',200,'lucky-gift-box.png',[15,20],2],
    [1499,'Crescent Lantern',100,'lucky-prayer.png',[20],3],
    [1498,'Lucky Dallah',50,'lucky-dallah.png',[15,16],1],
    [1497,'Lucky Dates',20,'lucky-dates.png',[15],2],
    [1496,'Moonlit Mosque',15000,'regular-mosque.png',[2,20]],
    [1495,'Crescent Star',7000,'regular-crescent.png',[2,20]],
    [1494,'Sincere Prayer',11000,'regular-portrait.png',[20]],
    [1493,'Holy Light',9000,'regular-book.png',[20]]
  ].map(([id,n0,price,file,cats,t],i)=>{
    const created=`2026-12-${30-Math.min(i,3)} 12:10:20`;
    const media={thumb:'gift-assets/'+file};
    if(t!==undefined)media.tag0=originalTags[t];
    if(!i)media.animation={src:'../features/world-gift/World-Gift-横幅试播.mp4',name:'全服礼物横幅试播.mp4',video:true};
    return {...defaults,id,n0,price,cats,media,created,updated:created,weight:9775+i,region:'海外',on:i!==5,multi:'是',combo:'是',
      type:cats.includes(4)?'亲密礼物':cats.includes(15)?'幸运礼物':'普通'};
  });
  let data={groups,gifts,history:originalTags},db,busy=false;
  const ready=new Promise(resolve=>{
    let req;
    try{req=indexedDB.open('yaloka-gifts-demo-v1',1)}catch{resolve();return}
    req.onupgradeneeded=()=>req.result.createObjectStore('demo');
    req.onerror=req.onblocked=()=>resolve();
    req.onsuccess=()=>{
      const get=req.result.transaction('demo').objectStore('demo').get('state');
      get.onsuccess=()=>{db=req.result;if(get.result)data=get.result;resolve()};
      get.onerror=()=>resolve();
    };
  });
  function warn(message){
    const d=popup.open?popup:editor.open?editor:null;
    if(d)$('[role=alert]',d).textContent=message;else toast(message);
  }
  async function commit(next,message,reset=false){
    if(busy)return;
    busy=true;
    try{
      if(db)await new Promise((resolve,reject)=>{
        const tx=db.transaction('demo','readwrite');tx.oncomplete=resolve;tx.onabort=reject;
        tx.objectStore('demo').put(next,'state');
      });
      data=next;popup.close();editor.close();
      if(reset){list.page=1;list.filters={}}
      render(!reset);toast(message+(db?'':'，仅当前页面有效'));
    }catch{warn('本地保存失败，请检查浏览器存储空间后重试')}
    finally{busy=false}
  }

  const states=Object.fromEntries(['groups','gifts','detail'].map(k=>[k,{page:1,size:10,filters:{}}]));
  let mode,list,groupId;
  const selected=new Set();
  const detailPath='#/gift/list/1?group_id=';
  const isGiftRoute=()=>Object.values(paths).includes(location.hash)||location.hash.startsWith(detailPath);
  async function route(){
    await ready;
    if(!isGiftRoute()){
      if(view.classList.contains('active')&&!location.hash)$('[data-invitation-statistics]').click();
      return;
    }
    popup.close();editor.close();
    mode=location.hash===paths.groups?'groups':location.hash===paths.gifts?'gifts':'detail';
    if(mode==='detail'){
      groupId=Number(location.hash.slice(detailPath.length));
      if(!data.groups.some(c=>c.id===groupId)){location.hash=paths.groups;return}
      states.detail.page=1;
    }
    list=states[mode];
    const key=mode==='detail'?'groups':mode;
    const active=$(`[data-gift="${key}"]`,nav);
    all('.view').forEach(n=>n.classList.toggle('active',n===view));
    all('.navBtn').forEach(n=>n.classList.toggle('active',n===active));
    document.body.classList.remove('invitation-statistics-active');
    nav.open=true;nav.parentElement.scrollTop=0;
    const title=mode==='detail'?data.groups.find(c=>c.id===groupId).n0+' · 礼物':titles[key];
    $('#topTitle').textContent=title;$('#topSubtitle').textContent='礼物管理 / '+titles[key]+(mode==='detail'?' / 礼物':'');
    document.title='业务运营后台 · '+title;window.scrollTo(0,0);render();
  }
  nav.onclick=e=>{
    const path=paths[e.target.dataset.gift];
    if(path)location.hash===path?route():location.hash=path;
  };
  new MutationObserver(()=>{
    if(view.classList.contains('active'))return;
    popup.close();editor.close();
    if(isGiftRoute())history.replaceState(history.state,'',location.href.split('#')[0]);
  }).observe(view,{attributes:true,attributeFilter:['class']});
  // Store wall time in UTC+5. Calendar arithmetic uses UTC to avoid local DST shifts.
  const defaultTimes={start:'00:00:00',end:'23:59:59'};
  function timeFields(name,value){
    const parts=(value.slice(11)||defaultTimes[name]).split(':');
    const label=name==='start'?'开始时间':'结束时间';
    const controls=['时','分','秒'].map((unit,i)=>{
      const values=Array.from({length:i===0?24:60},(_,n)=>String(n).padStart(2,'0'));
      return `<select aria-label="${label}（${unit}）">${values.map(n=>
        `<option ${n===(parts[i]||'00')?'selected':''}>${n}</option>`).join('')}</select>`;
    }).join('<span>:</span>');
    return `<div class="g-time" role="group" aria-label="${label}">${controls}</div>`;
  }
  const isoDay=d=>d.toISOString().slice(0,10);
  const dateIcon='<svg aria-hidden="true" width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><rect x="2.5" y="4" width="15" height="14" rx="2"/><path d="M6 2v4m8-4v4M3 9h14"/></svg>';
  function dateControl(name,value,label,withTime=false){
    const v=(value||'').replace(' ','T');
    const hint='请选择'+label;
    const date=v.slice(0,10);
    const stamp=withTime&&date?date+'T'+(v.slice(11)||defaultTimes[name]).padEnd(8,':00'):date;
    return `<div class="g-date">
      <input type="hidden" name="${name}" value="${esc(stamp)}">
      <div class="g-date-box">
        <button type="button" class="g-date-open" aria-label="${label}" aria-haspopup="dialog" aria-expanded="false">${dateIcon}<span data-hint="${hint}">${esc(date)||hint}</span></button>
        <button type="button" class="g-date-clear" aria-label="清空${label}" ${date?'':'hidden'}>×</button>
      </div>${withTime?timeFields(name,stamp):''}</div>`;
  }
  function setDateValue(slot,date){
    const field=$('input',slot),units=all('.g-time select',slot);
    if(!date&&units.length){
      const defaults=defaultTimes[field.name].split(':');
      units.forEach((el,i)=>el.value=defaults[i]);
    }
    field.value=date&&units.length?date+'T'+units.map(el=>el.value).join(':'):date;
    const text=$('span[data-hint]',slot);
    text.textContent=date||text.dataset.hint;
    $('.g-date-clear',slot).hidden=!date;
    if(editor.contains(slot))warn('');
  }
  editor.addEventListener('change',e=>{
    if(!e.target.matches('.g-time select'))return;
    const slot=e.target.closest('.g-date'),date=$('input',slot).value.slice(0,10);
    if(date)setDateValue(slot,date);
  });
  function openDate(slot){
    const control=$('.g-date-open',slot),inEditor=editor.contains(slot),field=$('input',slot);
    const today=time().slice(0,10);
    const other=slot.closest('form').elements[field.name==='end'?'start':'end'].value;
    const day=(field.value||other||today).slice(0,10);
    const panel=el('div','pm-ad g-calendar',inEditor?editor:view);
    panel.popover='auto';
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-label',control.getAttribute('aria-label'));
    const arrow=(act,icon,label)=>btn(act,icon,'',`aria-label="${label}"`);
    panel.innerHTML=`<div class="g-month">${arrow('py','«','上一年')}${arrow('pm','‹','上个月')}<strong aria-live="polite"></strong>${arrow('nm','›','下个月')}${arrow('ny','»','下一年')}</div>
      <div class="g-week">${[...'一二三四五六日'].map(x=>`<span>${x}</span>`).join('')}</div><div class="g-days"></div>
      <div class="g-date-actions">${btn('now','今天','pa-blue')}${btn('cancel','取消')}</div>`;
    let month=new Date(day.slice(0,7)+'-01T00:00:00Z');
    function drawMonth(){
      const y=month.getUTCFullYear(),m=month.getUTCMonth();
      $('strong',panel).textContent=`${y} 年 ${m+1} 月`;
      const offset=(month.getUTCDay()+6)%7;
      $('.g-days',panel).innerHTML=Array.from({length:42},(_,i)=>{
        const d=new Date(Date.UTC(y,m,i+1-offset)),date=isoDay(d);
        return btn('day',d.getUTCDate(),m!==d.getUTCMonth()?'g-muted':'',
          `aria-label="${date}" aria-pressed="${date===day}" ${date===today?'aria-current="date"':''}`);
      }).join('');
    }
    function anchor(){
      if(!control.isConnected||!panel.matches(':popover-open'))return;
      const r=control.getBoundingClientRect(),h=panel.offsetHeight;
      const bounds=inEditor?host.getBoundingClientRect():{top:0,bottom:innerHeight};
      if(r.bottom<=bounds.top||r.top>=bounds.bottom)return dismiss();
      const below=r.bottom+6+h<=innerHeight-8||r.top<innerHeight-r.bottom;
      panel.style.left=Math.max(8,Math.min(r.left,innerWidth-panel.offsetWidth-8))+'px';
      panel.style.top=Math.max(8,Math.min(below?r.bottom+6:r.top-h-6,innerHeight-h-8))+'px';
    }
    function accept(value){
      setDateValue(slot,value);panel.hidePopover();control.focus({preventScroll:true});
    }
    panel.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      const op=b.dataset.g,step={py:-12,pm:-1,nm:1,ny:12}[op];
      if(step){month.setUTCMonth(month.getUTCMonth()+step);drawMonth()}
      if(op==='day')accept(b.getAttribute('aria-label'));
      if(op==='now')accept(time().slice(0,10));
      if(op==='cancel'){panel.hidePopover();control.focus({preventScroll:true})}
    };
    const host=inEditor?$('.pa-body',editor):window;
    const dismiss=()=>{if(panel.matches(':popover-open'))panel.hidePopover()};
    panel.addEventListener('beforetoggle',e=>{
      if(e.newState==='open')return;
      control.setAttribute('aria-expanded','false');
      window.removeEventListener('resize',anchor);host.removeEventListener('scroll',anchor);
      editor.removeEventListener('close',dismiss);
      queueMicrotask(()=>panel.remove());
    });
    drawMonth();panel.showPopover();control.setAttribute('aria-expanded','true');anchor();
    window.addEventListener('resize',anchor);host.addEventListener('scroll',anchor);
    editor.addEventListener('close',dismiss);
    ($('.g-days [aria-pressed=true]',panel)||$('.g-month button',panel)).focus({preventScroll:true});
  }
  for(const root of [view,editor])root.addEventListener('click',e=>{
    const slot=e.target.closest('.g-date-box')?.closest('.g-date');if(!slot)return;
    if(e.target.closest('.g-date-clear'))setDateValue(slot,'');else openDate(slot);
  });

  function searchForm(){
    const f=list.filters;
    const field=(label,html)=>`<div class="pa-filter"><span>${label}</span>${html}</div>`;
    return `<form class="pa-box pa-search">
      ${field('礼物ID',input('id',f.id,'礼物ID'))}${field('礼物名称',input('title',f.title,'礼物名称'))}
      ${field('礼物价格',`<div class="pa-range">${input('min',f.min,'最低价格','type="number" step="any"')}至${input('max',f.max,'最高价格','type="number" step="any"')}</div>`)}
      ${field('礼物类别',select('category',f.category,'礼物类别',data.groups.map(c=>[c.id,c.n0]),'请选择礼物类别'))}
      ${field('上架状态',select('status',f.status,'上架状态',['上架','下架'],'请选择上架状态'))}
      ${field('创建时间',`<div class="g-date-range">${dateControl('start',f.start,'开始日期')}至${dateControl('end',f.end,'结束日期')}</div>`)}
      <div class="pa-actions"><button class="pa-primary">搜索</button>${btn('reset','重置','pa-green')}</div></form>`;
  }
  function matches(r){
    const f=list.filters;
    return (!f.id||String(r.id)===f.id.trim())&&(!f.title||langs.some((_,i)=>r['n'+i]?.toLowerCase().includes(f.title.trim().toLowerCase())))&&
      (!f.category||r.cats.includes(+f.category))&&(!f.status||r.on===(f.status==='上架'))&&
      (!f.min||Number(r.price)>=Number(f.min))&&(!f.max||Number(r.price)<=Number(f.max))&&
      (!f.start||r.created.slice(0,10)>=f.start)&&(!f.end||r.created.slice(0,10)<=f.end);
  }
  const toggle=(r,label)=>`<input name="enabled" type="checkbox" role="switch" aria-label="${label}${esc(r.n0)}" ${r.on?'checked':''}>`;
  const image=(url,alt)=>`<img src="${esc(url)}" alt="${esc(alt)}">`;
  function columns(){
    if(mode==='groups')return ['类别ID','类别名称',...langs.slice(1).map(l=>l+'名称'),'权重','是否显示','创建时间','修改时间','操作'];
    const detail=mode==='detail';
    return [...(detail?[]:['<input type="checkbox" name="all" aria-label="全选本页">']),'礼物ID','礼物名称',...(detail?[]:['海外标识']),
      '缩略图','价格','礼物动画','动画位置','礼物类型','所属分类','标签','权重','是否上架','创建时间','修改时间',...(detail?[]:['操作'])];
  }
  function row(r){
    const ops=html=>`<div class="pa-ops">${html}</div>`,edit=btn('edit','编辑','pa-edit');
    let cells;
    if(mode==='groups'){
      cells=[r.id,...langs.map((_,i)=>`<bdi>${esc(r['n'+i])||'--'}</bdi>`),r.weight,toggle(r,'显示'),r.created,r.updated,ops(btn('detail','查看此类礼物','pa-blue')+edit)];
    }else{
      const detail=mode==='detail',ani=r.media.animation;
      const tags=langs.map((l,i)=>r.media['tag'+i]?btn('tag',image(r.media['tag'+i],l+'标签'),'g-thumb',`data-i="${i}"`):'').join('');
      const names=`<div class="g-names">${langs.map((l,i)=>`<div>${l}名称：<bdi>${esc(r['n'+i])||'--'}</bdi></div>`).join('')}</div>`;
      const cats=data.groups.filter(c=>r.cats.includes(c.id)).map(c=>esc(c.n0)).join('<br>');
      cells=[...(detail?[]:[`<input type="checkbox" name="check" aria-label="选择礼物 ${r.id}">`]),r.id,detail?esc(r.n0):names,
        ...(detail?[]:[r.region==='通用'?'全部':r.region||'--']),btn('thumb',image(r.media.thumb,r.n0),'g-thumb'),esc(r.price),
        ani?btn('animation',ani.video?'查看视频':'查看文件','pa-primary g-small'):'--',esc(r.position),esc(r.type),cats||'--',tags||'--',
        r.weight,toggle(r,'上架'),r.created,r.updated,...(detail?[]:[ops(edit+btn('delete','删除','pa-red'))])];
    }
    return `<tr data-id="${r.id}">${cells.map(v=>`<td>${v}</td>`).join('')}</tr>`;
  }
  const wrap=()=>$('.pa-scroll',view);
  function shifts(){
    const box=wrap();if(!box)return;
    const max=box.scrollWidth-box.clientWidth;
    $('.pa-shift',view).hidden=max<=1;
    $('[data-g=left]',view).disabled=box.scrollLeft<1;
    $('[data-g=right]',view).disabled=box.scrollLeft>=max-1;
  }
  new ResizeObserver(shifts).observe(view);
  function selection(){
    const checks=all('[name=check]',view),master=$('[name=all]',view);
    master.checked=checks.length>0&&checks.length===selected.size;
    master.indeterminate=selected.size>0&&!master.checked;master.disabled=!checks.length;
    all('[data-g=bulk],[data-g=sync]',view).forEach(b=>b.disabled=!selected.size);
  }
  function render(keep=false){
    const offset=keep&&wrap()?[wrap().scrollLeft,wrap().scrollTop]:[0,0];
    selected.clear();
    const library=mode==='gifts',detail=mode==='detail';
    const rows=mode==='groups'?data.groups:data.gifts.filter(r=>detail?r.cats.includes(groupId):matches(r));
    const max=Math.max(1,Math.ceil(rows.length/list.size));
    const p=list.page=Math.min(max,Math.max(1,list.page)),start=(p-1)*list.size,heads=columns();
    const pages=Array.from({length:max},(_,i)=>i+1).filter(i=>Math.abs(i-p)<3||i===1||i===max);
    view.dataset.mode=mode;
    view.innerHTML=`<div class="pa-heading"><h2>${esc($('#topTitle').textContent)}</h2></div>${library?searchForm():''}
      <div class="pa-box"><div class="pa-toolbar"><div class="pa-actions">
      ${detail?btn('back','← 返回','pa-primary'):btn('add','＋ 新增','pa-primary')}
      ${library?btn('bulk','批量删除','g-delete')+btn('sync','同步至正式服','pa-primary'):''}</div>
      <div class="pa-shift">${btn('left','←','','aria-label="查看左侧列"')}${btn('right','→','','aria-label="查看右侧列"')}</div></div>
      <div class="pa-scroll" tabindex="0"><table><thead><tr>${heads.map(x=>`<th>${x}</th>`).join('')}</tr></thead>
      <tbody>${rows.length?rows.slice(start,start+list.size).map(row).join(''):`<tr><td class="pa-empty" colspan="${heads.length}">暂无数据</td></tr>`}</tbody></table></div>
      <div class="pa-pager">共 ${rows.length} 条 ${select('size',list.size,'每页条数',[10,20,50,100].map(n=>[n,n+'条/页']))}
      ${btn('prev','‹','',`aria-label="上一页" ${p===1?'disabled':''}`)}
      ${pages.map((i,j)=>(j&&i-pages[j-1]>1?'…':'')+btn('page',i,i===p?'pa-primary':'')).join('')}
      ${btn('next','›','',`aria-label="下一页" ${p===max?'disabled':''}`)}
      前往 ${input('page',p,'前往页码',`type="number" min="1" max="${max}"`)} 页</div></div>`;
    if(library)selection();
    wrap().onscroll=shifts;wrap().scrollTo(...offset);shifts();
  }

  function header(title,id='gift-secondary'){
    return `<header><h3 id="${id}">${esc(title)}</h3>${btn('close','×','','aria-label="关闭"')}</header>`;
  }
  function show(title,body,confirm,ok='确定'){
    popup.innerHTML=header(title)+`<div class="pa-body">${body}</div>`+(confirm?`<footer><span role="alert"></span>${btn('close','取消')}${btn('confirm',ok,'pa-primary')}</footer>`:'');
    popup.onclick=e=>{
      const b=e.target.closest('[data-g]');
      if(b?.dataset.g==='close')popup.close();
      if(b?.dataset.g==='confirm')confirm();
    };
    popup.showModal();
  }
  popup.onclose=()=>{if(!popup.open){popup.replaceChildren();popup.onclick=null}};
  function preview(src,title){
    if(typeof src==='string')show(title,image(src,title));
    else show(title,src.video?`<video controls muted autoplay src="${esc(src.src)}"></video>`:`<a download="${esc(src.name)}" href="${esc(src.src)}">下载 ${esc(src.name)}</a>`);
  }
  function change(key,r){
    const label=key==='groups'?(r.on?'隐藏':'显示'):(r.on?'下架':'上架');
    show(label+(key==='groups'?'分类':'礼物'),`确定${label}「${esc(r.n0)}」吗？`,()=>{
      const rows=data[key].map(x=>x===r?{...r,on:!r.on,updated:time()}:x);
      commit({...data,[key]:rows},'已'+label);
    });
  }
  const record=target=>data[mode==='groups'?'groups':'gifts'].find(r=>r.id===Number(target.closest('tr')?.dataset.id));
  view.onsubmit=e=>{
    e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
    if(f.min&&f.max&&+f.min>+f.max)return toast('最低价格不能高于最高价格');
    if(f.end&&f.start>f.end)return toast('创建结束时间不能早于开始时间');
    list.filters=f;list.page=1;render();
  };
  view.onchange=e=>{
    const n=e.target;
    if(n.name==='enabled'){n.checked=!n.checked;change(mode==='groups'?'groups':'gifts',record(n))}
    if(n.name==='size'){list.size=+n.value;list.page=1;render()}
    if(n.name==='page'){list.page=Math.trunc(+n.value)||1;render()}
    if(n.name==='all'||n.name==='check'){
      if(n.name==='all')all('[name=check]',view).forEach(c=>c.checked=n.checked);
      selected.clear();all('[name=check]:checked',view).forEach(c=>selected.add(record(c).id));selection();
    }
  };
  view.onkeydown=e=>{if(e.key==='Enter'&&e.target.name==='page')e.target.blur()};
  view.onclick=e=>{
    const b=e.target.closest('[data-g]');if(!b||b.disabled)return;
    const op=b.dataset.g,r=record(b);
    switch(op){
      case 'reset':list.filters={};list.page=1;render();break;
      case 'left':case 'right':wrap().scrollBy({left:(op==='left'?-1:1)*Math.max(160,wrap().clientWidth-345),behavior:'smooth'});break;
      case 'page':list.page=Number(b.textContent);render();break;
      case 'prev':list.page--;render();break;
      case 'next':list.page++;render();break;
      case 'detail':location.hash=detailPath+r.id;break;
      case 'back':location.hash=paths.groups;break;
      case 'add':case 'edit':openForm(r);break;
      case 'thumb':case 'animation':case 'tag':preview(r.media[op+(b.dataset.i||'')],r.n0);break;
      case 'bulk':case 'delete':{
        const ids=r?[r.id]:[...selected];
        show('删除礼物',`确定删除${r?'「'+esc(r.n0)+'」':'所选的 '+ids.length+' 个礼物'}吗？删除后将从礼物库和所属分类中移除。`,
          ()=>commit({...data,gifts:data.gifts.filter(x=>!ids.includes(x.id))},'已删除'),'删除');
        break;
      }
      case 'sync':show('同步至正式服',`已选 ${selected.size} 个礼物。本次仅模拟同步，不会写入正式服。`,()=>{popup.close();toast('模拟同步完成')},'模拟同步');break;
    }
  };

  let draft,pending=0;
  const field=(label,content,req=false)=>`<div class="pa-field"><span class="${req?'pa-required':''}">${label}</span><div>${content}</div></div>`;
  const textField=(key,label,attr='',req=false)=>field(label,input(key,draft[key],label,attr+(req?' required':'')),req);
  function radio(key,label,values){
    return field(label,`<div class="g-options">${values.map(v=>`<label><input type="radio" name="${key}" value="${v}" ${draft[key]===v?'checked':''}>${v}</label>`).join('')}</div>`);
  }
  function upload(key,label){
    const tag=key.startsWith('tag'),animation=key==='animation',banner=key.startsWith('banner');
    const src=draft.media[key],accept=animation?'video/*,.svga,.zip':banner&&mode==='gifts'?'image/*,.svga':'image/*';
    const helper=tag?'1:1 方形图片':animation?'拖拽或点击上传文件':banner&&mode==='gifts'?'支持图片和 SVGA，可拖拽上传':'建议 400 × 400 px，可拖拽上传';
    const tile=src?btn('preview',typeof src==='string'?image(src,label):esc(src.name),'g-file '+(typeof src==='string'?'':'g-filename'),'aria-label="预览'+label+'"'):
      btn(tag?'history':'choose','＋','g-file g-empty','aria-label="'+(tag?'从历史选择':'上传')+label+'"');
    return `<div class="g-upload" data-key="${key}" data-label="${label}">
      <input hidden type="file" accept="${accept}" aria-label="${label}文件">
      ${tile}<div class="g-tools">${tag?btn('history','从历史选择','pa-blue'):''}
      ${btn('choose',src?'替换':tag?'上传新图':'上传文件','pa-blue')}
      ${src?btn('clear','移除','pa-red'):`<small>${helper}</small>`}</div></div>`;
  }
  const sectionTitle=title=>`<h4>${title}</h4>`;
  const isTextLocale=key=>key==='n'||key==='desc';
  function localized(key,title){
    const required=key==='n';
    const control=i=>isTextLocale(key)
      ?input(key+i,draft[key+i],langs[i]+title,required&&i===0?'required':'')
      :upload(key+i,langs[i]+title);
    return `<section class="g-locale" data-field="${key}"><div class="g-locale-head">${sectionTitle(title)}
      ${btn('expand','','pa-blue',`aria-expanded="false" aria-controls="more-${key}"`)}</div>
      ${field('简体',control(0),required)}<div id="more-${key}" hidden>${langs.slice(1).map((l,i)=>field(l,control(i+1))).join('')}</div></section>`;
  }
  function updateLabels(){
    for(const block of all('.g-locale',editor)){
      const k=block.dataset.field,b=$('[data-g=expand]',block),open=b.getAttribute('aria-expanded')==='true';
      const count=langs.slice(1).filter((_,i)=>isTextLocale(k)?$('[name='+k+(i+1)+']',block).value.trim():draft.media[k+(i+1)]).length;
      b.textContent=(count?`已填 ${count}/8　`:'')+(open?'收起其他语言  ∧':'展开其他语言  ∨');
    }
  }
  function giftConfig(){
    const checks=data.groups.map(c=>`<label><input type="checkbox" name="cats" value="${c.id}" ${draft.cats.includes(c.id)?'checked':''}>${esc(c.n0)} (id:${c.id})</label>`).join('');
    return radio('region','地区标识',['通用','国内','海外'])+
      radio('unlock','解锁方式',['未锁定','VIP','财富等级','个人定制','开通守护','贵族专属'])+
      field('缩略图',upload('thumb','缩略图'),true)+textField('price','礼物价格','type="number" min="0" step="any"',true)+
      field('礼物动画',upload('animation','礼物动画'))+radio('motion','礼物位移',['开启','关闭'])+
      field('动画位置',select('position',draft.position,'动画位置',['全屏拉伸充满','居中','顶部','底部']),!!draft.media.animation)+
      field('礼物类型',select('type',draft.type,'礼物类型',['普通','搭子','cp','绑关系','花环','随机礼物','亲密礼物','魔法礼物','幸运礼物']),true)+
      textField('intimacy','额外亲密度','type="number"')+field('所属分类',`<div class="g-options">${checks}</div>`);
  }
  function openForm(original){
    const key=mode,lib=key==='gifts',noun=lib?'礼物':'分类';
    draft=original?{...original,media:{...original.media}}:{...defaults,media:{},cats:[],jump:lib?'':'不跳转'};
    pending=0;
    draft.status=lib?(draft.on?'上架':'下架'):(draft.on?'显示':'不显示');
    const names=lib?localized('n','礼物名称'):`<div class="g-names-form">${langs.map((lang,i)=>
      textField('n'+i,!i?'类别名称':i===1?'繁体分组名':lang+'名称','',!i)).join('')}</div>`;
    const weight=field('权重',`<div class="pa-duration">${btn('minus','−','','aria-label="减少数值"')}${input('weight',draft.weight,'权重','type="number"')}${btn('plus','＋','','aria-label="增加数值"')}</div>`);
    const flags=[['hide','是否隐藏'],['multi','是否赠送多个数量'],['people','是否赠送多个人'],['combo','是否支持连击'],['collapse','送礼是否收起面板']];
    editor.innerHTML=`<form>${header((original?'编辑':'新增')+noun,'gift-heading')}
      <div class="pa-body">
      ${lib?textField('id','礼物ID',original?'disabled':'type="number" min="1"'):''}
      ${names}
      ${lib?giftConfig():''}
      ${localized('banner','Banner 图')}
      ${radio('jump','是否跳转',['跳转','不跳转'])}${textField('link','跳转页面URL')}
      ${lib?localized('tag','礼物标签')+localized('desc','礼物描述'):''}
      ${weight}${lib?radio('status','是否上架',original?['上架','下架']:['下架']):radio('status','是否启用',['显示','不显示'])}
      ${lib?flags.map(([k,l])=>radio(k,l,['是','否'])).join('')+
        field('开始时间 (UTC+5)',dateControl('start',draft.start,'开始日期',true))+field('结束时间 (UTC+5)',dateControl('end',draft.end,'结束日期',true))+
        textField('version','礼物资源版本号'):''}
      </div><footer><span role="alert"></span>${btn('close','取消')}<button class="pa-primary">确定</button></footer></form>`;
    updateLabels();editor.showModal();$('.pa-body',editor).scrollTop=0;
    $('form',editor).onsubmit=e=>{
      e.preventDefault();
      if(pending)return warn('请等待文件读取完成');
      const fd=new FormData(e.target),r={...draft};
      for(const [k,v] of fd)if(k!=='cats')r[k]=v.trim();
      if(!r.n0){$('[name=n0]',editor).focus();return warn(lib?'请填写礼物名称':'请填写类别名称')}
      if(lib&&!r.media.thumb){$('[data-key=thumb] button',editor).focus();return warn('请上传缩略图')}
      if(lib&&r.start&&r.end&&r.start>r.end)return warn('结束时间不能早于开始时间');
      r.id=original?.id||Number(r.id)||Math.max(0,...data[key].map(x=>x.id))+1;
      if(!Number.isSafeInteger(r.id)||(!original&&data[key].some(x=>x.id===r.id)))return warn('请填写有效且未使用的ID');
      r.cats=fd.getAll('cats').map(Number);r.on=['上架','显示'].includes(r.status);
      r.weight=Number(r.weight)||0;r.updated=time();r.created=original?.created||r.updated;
      const rows=original?data[key].map(x=>x.id===r.id?r:x):[r,...data[key]];
      if(!lib)rows.sort((a,b)=>b.weight-a.weight);
      const changed=langs.map((_,i)=>'tag'+i).filter(k=>r.media[k]&&r.media[k]!==original?.media[k]).map(k=>r.media[k]);
      const history=[...new Set([...changed,...data.history])];
      if(!original&&!lib)list.page=1+Math.floor(rows.indexOf(r)/list.size);
      commit({...data,[key]:rows,history},noun+'已保存',!original&&lib);
    };
  }

  function refreshSlot(slot,src){
    const {key,label}=slot.dataset;
    if(src)draft.media[key]=src;else delete draft.media[key];
    slot.outerHTML=upload(key,label);warn('');updateLabels();
    if(key==='animation')$('[name=position]',editor).closest('.pa-field').firstElementChild.classList.toggle('pa-required',!!src);
  }
  function historyPicker(slot){
    const current=draft.media[slot.dataset.key];
    const grid=data.history.map((src,i)=>btn('pick',image(src,tagTitle(src)||'历史标签 '+(i+1)),'g-choice',
      `data-index="${i}" title="${tagTitle(src)||'历史标签 '+(i+1)}" aria-pressed="${src===current}"`)).join('');
    show(slot.dataset.label+' · 从历史选择',`<div class="g-history">${grid||'暂无历史标签'}</div>`);
    const closeHandler=popup.onclick;
    popup.onclick=e=>{
      closeHandler(e);
      const b=e.target.closest('[data-g=pick]');if(!b)return;
      popup.close();refreshSlot(slot,data.history[+b.dataset.index]);
    };
  }
  editor.onclick=e=>{
    const b=e.target.closest('[data-g]');if(!b)return;
    const slot=b.closest('.g-upload');
    switch(b.dataset.g){
      case 'close':editor.close();break;
      case 'expand':{
        const open=b.getAttribute('aria-expanded')==='true';
        $('#'+b.getAttribute('aria-controls'),editor).hidden=open;
        b.setAttribute('aria-expanded',String(!open));updateLabels();break;
      }
      case 'plus':$('[name=weight]',editor).stepUp();break;
      case 'minus':$('[name=weight]',editor).stepDown();break;
      case 'choose':$('input',slot).click();break;
      case 'clear':refreshSlot(slot,null);break;
      case 'preview':preview(draft.media[slot.dataset.key],slot.dataset.label);break;
      case 'history':historyPicker(slot);break;
    }
  };
  editor.oninput=()=>{warn('');updateLabels()};
  async function loadFile(slot,file){
    if(!file||slot.inert)return;
    const current=draft,k=slot.dataset.key;
    pending++;slot.inert=true;
    try{
      const animation=k==='animation',svga=/\.svga$/i.test(file.name);
      if(!animation&&!(svga&&k.startsWith('banner')&&mode==='gifts')&&!file.type.startsWith('image/'))throw Error('请选择图片文件');
      if(animation&&!file.type.startsWith('video/')&&!svga&&!/\.zip$/i.test(file.name))throw Error('请选择动画文件');
      const src=await new Promise((resolve,reject)=>{
        const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('文件读取失败'));reader.readAsDataURL(file);
      });
      if(!animation&&!svga){
        const img=new Image();img.src=src;
        await img.decode().catch(()=>{throw Error('图片无法读取，请重新选择')});
        if(k.startsWith('tag')&&img.naturalWidth!==img.naturalHeight)throw Error('请上传宽高比为 1:1 的方形标签图');
      }
      if(current===draft&&slot.isConnected&&editor.open)refreshSlot(slot,animation||svga?{src,video:file.type.startsWith('video/'),name:file.name}:src);
    }catch(err){if(current===draft&&editor.open)warn(err.message)}
    finally{slot.inert=false;if(current===draft)pending--}
  }
  editor.onchange=e=>{
    if(e.target.type!=='file')return;
    loadFile(e.target.closest('.g-upload'),e.target.files[0]);e.target.value='';
  };
  editor.ondragover=e=>{
    e.preventDefault();e.target.closest('.g-upload')?.classList.add('g-over');
  };
  editor.ondragleave=e=>e.target.closest('.g-upload')?.classList.remove('g-over');
  editor.ondrop=e=>{
    e.preventDefault();const slot=e.target.closest('.g-upload');
    if(slot){slot.classList.remove('g-over');loadFile(slot,e.dataTransfer.files[0])}
  };
  window.addEventListener('hashchange',route);
  route();
})();
