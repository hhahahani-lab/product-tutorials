// Local prototype. No production requests, notification delivery, or live links.
(() => {
  'use strict';
  const $ = (s, el=document) => el.querySelector(s);
  const $$ = (s, el=document) => [...el.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const paths = {banner:'#/atlasesList/data', categories:'#/activity/groupList', splash:'#/splashScreen/list'};
  const labels = {banner:'banner后台管理', categories:'活动分类管理', splash:'开屏页后台管理'};
  const positions=['首页','动态','房间','私聊'];
  const audiences=['全体用户','签约用户','签约视频主播','主播和代理'];
  const regions=['全部','海外','国内'];
  const statuses=['待上架','已上架','已下架','已删除'];
  const languages=['','英文','繁体','阿拉伯语','土耳其语','西班牙语','印尼语','波斯语','泰语'];
  const formats=['长形背景图','长形前景图','竖形图'];
  const splashLanguages=['简体','繁体','英文'];
  const utc5=()=>new Date(Date.now()+18000000).toISOString().slice(0,19);
  const time=s=>esc((s.length===16?s+':00':s).replace('T',' '));
  const node=(tag,cls,host=document.body)=>{
    const el=document.createElement(tag);el.className=cls;host.append(el);return el;
  };
  const nav=document.createElement('details');
  nav.id='placement-nav';
  nav.innerHTML='<summary>活动管理</summary>'+Object.entries(labels).map(([k,v])=>
    `<button type="button" class="navBtn" data-placement="${k}">${v}</button>`).join('');
  ($('#h5-nav')||$('.nav [data-view="dashboard"]')).before(nav);
  const section=node('section','view pm-ad',$('.content'));
  section.id='view-placements';
  const editor=node('dialog','pm-ad pa-editor'), confirmBox=node('dialog','pm-ad pa-confirm'), viewer=node('dialog','pm-ad pa-viewer');
  const manager=node('dialog','pm-ad pa-categories');
  const dialogs=[viewer,confirmBox,editor,manager];
  dialogs.forEach(d=>d.setAttribute('aria-labelledby',d.classList[1]+'-title'));
  const categoryNames={zh:'类别名称','zh-Hant':'繁体名称',en:'英文名称',ar:'阿拉伯语名称',fa:'波斯语名称',th:'泰语名称',tr:'土耳其语名称',es:'西班牙语名称',idn:'印尼语名称'};
  const byWeight=(a,b)=>b.weight-a.weight||a.code-b.code;
  const tableHeads={
    categories:['类别ID',categoryNames.zh,'权重','是否显示',...Object.values(categoryNames).slice(1),'创建时间','修改时间','操作'],
    banner:['Banner标题','Banner位置','活动分类','排序','展示对象','长行预览图','长形预览图(阿语)','竖形预览图','竖形预览图(阿语)','创建时间','展示时间(utc+5)','地区标识','Banner地址','状态','操作'],
    splash:['开屏标题','开屏预览(简体)','开屏预览(繁体)','开屏预览(英文)','展示时长','展示对象','地区标识','创建时间','展示时间','状态','操作']
  };
  const banner='placement-banner.png',invite='../assets/invitation-rewards-banner.webp',splash='placement-splash.png';
  const samples=[
    ['情人节 · Rose Destiny',0,1,banner],['邀请新主播奖励',0,1,invite],['每周 CP',2,2,splash],
    ['新年庆典',1,0],['圣诞 TOP1',0,2],['月度 CP TOP1',3,2],['代理锦标赛',1,1],
    ['幸运礼物',2,0],['生日庆典',0,0],['开斋节活动',0,0],['周末派对',2,2],['周年庆典',0,3]
  ];
  function base(kind,i,title,status){
    const month=['2027-02','2027-01','2026-12','2026-11'][status];
    return {kind,id:kind+'-'+i,title,status,created:'2026-12-'+(27-i)+'T10:20:30',
      start:month+'-01T00:00:00',end:month+'-28T23:59:59',region:i%3===2?'全部':'海外',audience:audiences[0],
      images:{},link:'',prefix:'',color:'#101010',h5:'',duration:3,position:[],rank:53-i,notice:'',long:'',longPrefix:'',vertical:''};
  }
  // Keep category identity independent of localized titles, display order and notification settings.
  const data={
    categories:[
      {id:'user',zh:'用户活动','zh-Hant':'用戶活動',en:'User',ar:'فعاليات المستخدمين',icon:'🎉'},
      {id:'platform',zh:'平台活动','zh-Hant':'平台活動',en:'Platform',ar:'فعاليات المنصة',icon:'🏆'}
    ],
    banner:samples.map(([title,pos,status,art],i)=>{
      const r=base('banner',i,title,status);r.position=[positions[pos]];r.audience=audiences[i<3?0:i%4];
      r.category=[2,4,5,8,10].includes(i)?'user':'platform';
      if(i===2)r.notice='关闭';
      if(i===1)r.position.push('动态');
      if(art)r.images[pos===2?'2-0':'0-0']=art;
      if(!i){r.link='yaloka:///web_immersive?url={h5_www_url}/activity/rose';r.notice='开启'}
      if(i===1)r.long='https://example.invalid/invite';
      return r;
    }),
    splash:['圣诞 TOP1','月度 CP TOP1','情人节 · Rose Destiny'].map((title,i)=>{
      const r=base('splash',i,title,i?2:1);r.duration=i===1?3:5;
      if(i<2)r.h5='https://example.invalid/activity/splashScreen/'+(i?'cp':'christmas');
      r.images['s-0']=splash;return r;
    })
  };
  // Store both metadata and local image data atomically, outside the shared admin state.
  const ready=new Promise(resolve=>{
    let req;
    try{req=indexedDB.open('yaloka-placements-demo-v1',1)}catch{resolve(null);return}
    req.onupgradeneeded=()=>req.result.createObjectStore('lists');
    req.onerror=req.onblocked=()=>resolve(null);
    req.onsuccess=()=>{
      const db=req.result,tx=db.transaction('lists');
      for(const k of Object.keys(data)){
        const get=tx.objectStore('lists').get(k);
        get.onsuccess=()=>{if(Array.isArray(get.result))data[k]=get.result};
      }
      tx.oncomplete=()=>resolve(db);tx.onabort=()=>resolve(null);
    };
  });
  async function persist(key,rows){
    const db=await ready;
    if(db)await new Promise((resolve,reject)=>{
      const tx=db.transaction('lists','readwrite');tx.oncomplete=resolve;tx.onabort=reject;
      tx.objectStore('lists').put(rows,key);
    });
    data[key]=rows;return Boolean(db);
  }
  function save(r){
    const rows=data[r.kind].slice(),idx=rows.findIndex(x=>x.id===r.id);
    if(idx<0)rows.unshift(r);else rows[idx]=r;
    if(r.kind==='banner')rows.sort((a,b)=>b.rank-a.rank);
    if(r.kind==='categories')rows.sort(byWeight);
    return persist(r.kind,rows);
  }
  const pageState=()=>({page:1,size:10,filters:{}});
  const lists={categories:pageState(),banner:pageState(),splash:pageState()};
  let kind, isBanner, list, draft, pending=0;
  const opts=(values,value,placeholder)=> (placeholder===undefined?'':`<option value="">${placeholder}</option>`)+
    values.map(t=>`<option ${t===value?'selected':''}>${esc(t)}</option>`).join('');
  const select=(name,values,v,ph,attr='')=>`<select name="${name}" ${attr}>${opts(values,v,ph)}</select>`;
  const input=(name,v,ph='',attr='')=>`<input name="${name}" value="${esc(v)}" placeholder="${ph}" ${attr}>`;
  const button=(op,title,cls='',attr='')=>`<button type="button" data-pa="${op}" class="${cls}" ${attr}>${title}</button>`;
  const action=(title,cls='')=>`<button type="submit" class="pa-primary ${cls}">${title}</button>`;
  const range=(key,title,values,required=false)=>{
    const date=(k,when)=>input(k,values[k],'',`aria-label="${title}${when}" type="${required?'datetime-local':'date'}" ${required?'step="1" required':''}`);
    return `<div class="pa-range">${date(key+'start','开始')}<span>至</span>${date(key+'end','结束')}</div>`;
  };
  function categoryOptions(value,required=false){
    const choices=data.categories.map(c=>`<option value="${c.id}" ${value===c.id?'selected':''}>${esc(c.zh)}${c.enabled?'':'（不显示）'}</option>`).join('');
    return `<select name="category" aria-label="活动分类" ${required?'required':''}><option value="">${required?'请选择活动分类':'全部'}</option>${choices}</select>`;
  }
  const categoryIcon=c=>c.icon.startsWith('data:image/')?`<img alt="" src="${esc(c.icon)}">`:esc(c.icon);
  function categoryCell(c){
    return `<span class="pa-category-name">${c.icon?`<span aria-hidden="true">${categoryIcon(c)}</span>`:''}<bdi>${esc(c.zh)}</bdi></span>`;
  }
  function categoryRow(c){
    const translations=Object.keys(categoryNames).slice(1).map(key=>`<bdi>${esc(c[key])||'--'}</bdi>`);
    const toggle=`<input type="checkbox" role="switch" name="enabled" aria-label="显示${esc(c.zh)}" ${c.enabled?'checked':''}>`;
    const ops=button('edit','编辑','pa-edit');
    const cells=[c.code,categoryCell(c),c.weight,toggle,...translations,time(c.created),time(c.updated),`<div class="pa-ops">${ops}</div>`];
    return `<tr data-id="${c.id}">${cells.map(v=>'<td>'+v+'</td>').join('')}</tr>`;
  }
  function filterBox(){
    const f=list.filters,title=isBanner?'Banner标题':'开屏标题';
    const filter=(title,ctrl)=>`<div class="pa-filter"><span>${title}</span>${ctrl}</div>`;
    return `<form class="pa-box pa-search">
    ${filter(title,input('title',f.title,'请输入'+title,'aria-label="'+title+'"'))}
    ${isBanner?filter('Banner位置',select('position',positions,f.position,'请选择Banner位置','aria-label="Banner位置"'))+
      filter('活动分类',categoryOptions(f.category))+
      filter('展示对象',select('audience',audiences,f.audience,'全部','aria-label="展示对象"')):''}
    ${filter('创建时间',range('c','创建时间',f))}${filter('展示时间',range('d','展示时间',f))}
    ${filter('状态',select('status',statuses,f.status,isBanner?'请选择状态':'全部','aria-label="状态"'))}
    <div class="pa-actions">${action('搜索')}${button('reset','重置','pa-green')}</div></form>`;
  }
  function matches(r){
    const f=list.filters;
    return (!f.title||r.title.toLowerCase().includes(f.title.trim().toLowerCase()))&&
      (!f.position||r.position.includes(f.position))&&(!f.audience||r.audience===f.audience)&&
      (!f.category||r.category===f.category)&&(!f.status||statuses[r.status]===f.status)&&
      (!f.cstart||r.created.slice(0,10)>=f.cstart)&&(!f.cend||r.created.slice(0,10)<=f.cend)&&
      (!f.dstart||r.end.slice(0,10)>=f.dstart)&&(!f.dend||r.start.slice(0,10)<=f.dend);
  }
  function row(r){
    const img=key=>{
      const sources=key.startsWith('0-')?[r.images[key],r.images['1-'+key.slice(2)]].filter(Boolean):[r.images[key]].filter(Boolean);
      return sources.length?button('zoom',sources.map(src=>`<img src="${esc(src)}" alt="">`).join(''),'pa-thumb '+(key.startsWith('0-')?'':'pa-portrait'),`data-key="${key}" aria-label="预览${esc(r.title)}${key}"`):'--';
    };
    const url=s=>`<span class="pa-url">${esc(s)||'--'}</span>`;
    const dates=time(r.start)+(isBanner?' 至 ':' - ')+time(r.end);
    const audience=r.audience,area=r.region==='全部'?'全部地区':r.region;
    const cells=isBanner?[esc(r.title),r.position.join('、'),categoryCell(data.categories.find(c=>c.id===r.category)),r.rank,audience,img('0-0'),img('0-3'),img('2-0'),img('2-3'),time(r.created),dates,area,url([r.long,r.vertical].filter(Boolean).join(' '))]:
     [esc(r.title),...[0,1,2].map(i=>r.h5?url(r.h5):img('s-'+i)),r.duration+'s',audience,area,time(r.created),dates];
    const text=isBanner?['待上架','上架','下架','已删除'][r.status]:statuses[r.status];
    const ops=r.status===3?'--':button('edit','编辑','pa-edit')+button('remove','删除','pa-red',r.status===1?'disabled':'')+
      (r.status===1?button('off','下架','pa-blue'):button('on','上架','pa-amber'));
    cells.push(`<span class="pa-status pa-st${r.status}">${text}</span>`,`<div class="pa-ops">${ops}</div>`);
    return `<tr data-id="${r.id}">${cells.map(v=>'<td>'+v+'</td>').join('')}</tr>`;
  }
  function syncScroll(){
    const wrap=$('.pa-scroll',section);
    if(!wrap||!wrap.clientWidth)return;
    const limit=wrap.scrollWidth-wrap.clientWidth;
    $('.pa-shift',section).hidden=limit<=1;
    $('[data-pa=left]',section).disabled=wrap.scrollLeft<1;
    $('[data-pa=right]',section).disabled=wrap.scrollLeft>=limit-1;
  }
  new ResizeObserver(syncScroll).observe(section);
  function draw(){
    const rows=kind==='categories'?data.categories:data[kind].filter(matches),n=rows.length,max=Math.max(1,Math.ceil(n/list.size));
    list.page=Math.max(1,Math.min(list.page,max));
    const p=list.page,start=(p-1)*list.size,headers=tableHeads[kind];
    const pages=Array.from({length:max},(_,i)=>i+1).filter(i=>Math.abs(i-p)<3||i===1||i===max);
    $('.pa-grid',section).innerHTML=`<div class="pa-scroll" tabindex="0" aria-label="${labels[kind]}列表"><table><thead><tr>${headers.map(x=>'<th>'+x+'</th>').join('')}</tr></thead>
    <tbody>${n?rows.slice(start,start+list.size).map(kind==='categories'?categoryRow:row).join(''):'<tr><td class="pa-empty" colspan="'+headers.length+'">暂无数据</td></tr>'}</tbody></table></div>
    <div class="pa-pager">共 ${n} 条 ${select('size',[10,20,50,100].map(x=>x+'条/页'),list.size+'条/页',undefined,'aria-label="每页条数"')}
    ${button('prev','‹','',p===1?'disabled aria-label="上一页"':'aria-label="上一页"')}
    ${pages.map((i,j)=>(j&&pages[j-1]!==i-1?'…':'')+button('page',i,i===p?'pa-primary':'')).join('')}
    ${button('next','›','',p===max?'disabled aria-label="下一页"':'aria-label="下一页"')}
    前往 ${input('jump',p,'',`type="number" min="1" max="${max}" aria-label="前往页码"`)} 页</div>`;
    $('.pa-scroll',section).onscroll=syncScroll;
    syncScroll();
  }
  function render(){
    section.classList.toggle('pa-groups',kind==='categories');
    section.innerHTML=`<div class="pa-heading"><h2>${labels[kind]}</h2></div>${kind==='categories'?'':filterBox()}
    <div class="pa-box"><div class="pa-toolbar"><div class="pa-actions">${button('add','＋ 新增','pa-primary')}</div>
    <div class="pa-shift" hidden>${button('left','←','','aria-label="查看左侧列"')}${button('right','→','','aria-label="查看右侧列"')}</div></div><div class="pa-grid"></div></div>`;
    draw();
  }
  function route(){
    const k=Object.keys(paths).find(x=>paths[x]===location.hash);
    if(!k){if(section.classList.contains('active')&&!location.hash)($('[data-invitation-statistics]')||$('.nav [data-view="dashboard"]')).click();return}
    dialogs.forEach(d=>d.close());
    kind=k;isBanner=k==='banner';list=lists[k];
    const entry=$('[data-placement="'+k+'"]',nav);
    $$('.view').forEach(v=>v.classList.toggle('active',v===section));
    $$('.navBtn').forEach(b=>b.classList.toggle('active',b===entry));
    document.body.classList.remove('invitation-statistics-active');
    document.title='业务运营后台 · '+labels[k];$('#topTitle').textContent=labels[k];$('#topSubtitle').textContent='活动管理 / '+labels[k];
    nav.open=true;nav.parentElement.scrollTop=0;window.scrollTo(0,0);render();
    requestAnimationFrame(()=>{if(section.classList.contains('active'))nav.parentElement.scrollTop=0});
  }
  nav.onclick=e=>{const k=e.target.closest('[data-placement]')?.dataset.placement;if(k)location.hash===paths[k]?route():location.hash=paths[k]};
  new MutationObserver(()=>{
    if(section.classList.contains('active'))return;
    dialogs.forEach(d=>d.close());
    if(Object.values(paths).includes(location.hash))history.replaceState(history.state,'',location.href.split('#')[0]);
  }).observe(section,{attributes:true,attributeFilter:['class']});
  section.onsubmit=e=>{
    e.preventDefault();const filters=Object.fromEntries(new FormData(e.target));
    for(const k of ['c','d'])if(filters[k+'end']&&filters[k+'start']>filters[k+'end'])return toast('开始日期不能晚于结束日期');
    list.filters=filters;list.page=1;draw();
  };
  section.onchange=e=>{
    if(e.target.name==='enabled')toggleCategory(e.target);
    if(e.target.name==='size'){list.size=parseInt(e.target.value,10);list.page=1;draw()}
    if(e.target.name==='jump'){list.page=parseInt(e.target.value,10)||1;draw()}
  };
  section.onkeydown=e=>{if(e.target.name==='jump'&&e.key==='Enter')e.target.blur()};
  section.onclick=e=>{
    const b=e.target.closest('[data-pa]');if(!b||b.disabled)return;
    const r=data[kind].find(x=>x.id===b.closest('tr')?.dataset.id);
    switch(b.dataset.pa){
      case 'left':case 'right':{
        const wrap=$('.pa-scroll',section);
        wrap.scrollBy({left:(b.dataset.pa==='left'?-1:1)*Math.max(160,wrap.clientWidth-360),behavior:'smooth'});
        break;
      }
      case 'reset':list.filters={};list.page=1;render();break;
      case 'add':case 'edit':kind==='categories'?editCategory(r):edit(r);break;
      case 'zoom':preview(b.innerHTML,r.title);break;
      case 'on':case 'off':case 'remove':changeStatus(r,b.dataset.pa,b.textContent);break;
      case 'prev':list.page--;draw();break;
      case 'next':list.page++;draw();break;
      case 'page':list.page=Number(b.textContent);draw();break;
    }
  };
  function shell(id,title,body,foot=true){
    return `<form><header><h3 id="${id}-title">${esc(title)}</h3>${button('close','×','','aria-label="关闭"')}</header>
    <div class="pa-body">${body}</div>${foot?`<footer><span role="alert"></span>${button('close','取消')}${action('确定')}</footer>`:''}</form>`;
  }
  function preview(html,title){
    viewer.innerHTML=shell('pa-viewer',title,`<div class="pa-full">${html}</div>`,false);
    viewer.showModal();
  }
  function warn(d,text){$('[role=alert]',d).textContent=text}
  async function readImage(file){
    const src=await new Promise((resolve,reject)=>{
      const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);
    });
    const image=new Image();image.src=src;await image.decode();
    return src;
  }
  async function toggleCategory(el){
    const c=data.categories.find(c=>c.id===el.closest('tr').dataset.id);
    el.disabled=true;
    try{
      const updated=utc5(),stored=await save({...c,enabled:el.checked,updated});
      if(el.isConnected)el.closest('tr').querySelector('td:nth-last-child(2)').textContent=time(updated);
      toast(stored?(el.checked?'已设为显示':'已设为不显示'):'仅保留在本次预览中');
    }catch{el.checked=c.enabled;toast('保存失败，请检查浏览器存储空间')}
    finally{el.disabled=false}
  }
  function editCategory(r){
    const code=Math.max(0,...data.categories.map(c=>c.code))+1;
    const item=r?{...r}:{kind:'categories',id:'category-'+code,code,icon:'',weight:0,enabled:false,created:utc5()};
    const names=Object.entries(categoryNames).map(([key,label])=>field(label,
      input(key,item[key],'请输入'+label,`aria-label="${label}" lang="${key==='idn'?'id':key}" dir="auto" ${key==='zh'?'required':''}`),key==='zh')).join('');
    const icon=`<div class="pa-drop">${button('icon','','pa-icon-change','aria-label="上传分类图标"')}
      <input type="file" hidden accept="image/*" aria-label="分类图标">
      ${button('clear','移除','pa-red')}</div>`;
    const weight=`<div class="pa-duration">${button('minus','−','','aria-label="减少权重"')}
      ${input('weight',item.weight,'0','type="number" aria-label="权重"')}
      ${button('plus','＋','','aria-label="增加权重"')}<span class="pa-hint">权重越大，分类越靠前</span></div>`;
    const state=['显示','不显示'].map((label,i)=>`<label><input type="radio" name="enabled" value="${i}" ${item.enabled===!i?'checked':''}> ${label}</label>`).join('');
    manager.innerHTML=shell('pa-categories',r?'编辑活动分类':'新增活动分类',
      names+field('分类图标',icon)+field('权重',weight)+field('是否启用',state));
    const form=$('form',manager),submit=$('[type=submit]',form),file=$('[type=file]',form);
    const change=$('[data-pa=icon]',form),clear=$('[data-pa=clear]',form);
    function showIcon(){
      change.innerHTML=`<span>${categoryIcon(item)||'＋'}</span><div>拖拽图片到此处，或 <b>${item.icon?'点击替换':'点击上传'}</b></div>`;
      clear.hidden=!item.icon;
    }
    async function choose(image){
      if(!image||submit.disabled)return;
      change.disabled=clear.disabled=submit.disabled=true;
      try{
        item.icon=await readImage(image);
        if(form.isConnected){showIcon();warn(manager,'')}
      }catch{if(form.isConnected)warn(manager,'无法读取图标，请重新选择图片')}
      finally{change.disabled=clear.disabled=submit.disabled=false}
    }
    showIcon();
    change.onclick=()=>file.click();
    change.ondragover=e=>{e.preventDefault();change.classList.add('pa-dragging')};
    change.ondragleave=()=>change.classList.remove('pa-dragging');
    change.ondrop=e=>{e.preventDefault();change.ondragleave();choose(e.dataTransfer.files[0])};
    file.onchange=()=>{choose(file.files[0]);file.value=''};
    clear.onclick=()=>{item.icon='';showIcon()};
    $('[data-pa=plus]',form).onclick=()=>form.elements.weight.stepUp();
    $('[data-pa=minus]',form).onclick=()=>form.elements.weight.stepDown();
    form.oninput=()=>warn(manager,'');
    form.onsubmit=e=>{
      e.preventDefault();if(submit.disabled)return;
      const values=new FormData(form);
      for(const key of Object.keys(categoryNames))item[key]=values.get(key).trim();
      if(!item.zh){form.elements.zh.focus();return warn(manager,'请填写类别名称')}
      if(data.categories.some(c=>c.id!==item.id&&c.zh===item.zh)){
        form.elements.zh.focus();return warn(manager,'类别名称已存在');
      }
      item.weight=Number(values.get('weight'));item.enabled=values.get('enabled')==='0';item.updated=utc5();
      commit(manager,item,!r);
    };
    manager.showModal();$('.pa-body',manager).scrollTop=0;
  }
  async function commit(d,record,reset){
    const submit=$('[type=submit]',d);submit.disabled=true;
    try{
      const persisted=await save(record);
      d.close();
      if(kind===record.kind){
        if(reset){list.filters={};list.page=1;render()}else draw();
      }
      toast(persisted?'已保存到本地 Demo':'仅保留在本次预览中');
    }catch{warn(d,'本地保存失败，请检查浏览器存储空间')}
    finally{submit.disabled=false}
  }
  function changeStatus(r,op,label){
    if(!r||r.status===3||(op==='remove'&&r.status===1))return;
    const next={on:1,off:2,remove:3}[op];
    confirmBox.innerHTML=shell('pa-confirm',label+'确认',`确认${label}「${esc(r.title)}」？`);
    $('button[type=submit]',confirmBox).textContent=label;
    confirmBox.onsubmit=e=>{e.preventDefault();commit(confirmBox,{...r,status:next})};
    confirmBox.showModal();$('footer [data-pa=close]',confirmBox).focus();
  }
  for(const d of dialogs){
    d.addEventListener('click',e=>{if(e.target.closest('[data-pa=close]'))d.close()});
    d.onclose=()=>{if(!d.open)d.replaceChildren()};
  }
  function field(label,ctrl,required=false){
    return `<div class="pa-field"><span class="${required?'pa-required':''}">${label}：</span><div>${ctrl}</div></div>`;
  }
  function upload(key,name){
    const src=draft.images[key];
    const photo=src?`<img src="${esc(src)}" alt="${esc(name)}">`:'＋';
    return `<div class="pa-upload" data-key="${key}">
    ${button(src?'zoom':'file',photo,'pa-tile','aria-label="'+(src?'预览':'上传')+name+'"')}
    <input type="file" accept="image/*" hidden aria-label="${name}">
    ${src?`<div>${button('file','替换','pa-blue')}${button('clear','删除','pa-red')}</div>`:''}</div>`;
  }
  function uploadGrid(){
    const cell=(key,title,required=false)=>`<div class="pa-slot"><span class="${required?'pa-required':''}">${title}：</span>${upload(key,title)}</div>`;
    return isBanner?formats.map((fmt,i)=>languages.map((lang,j)=>cell(i+'-'+j,fmt+(lang?'('+lang+')':''))).join('')).join(''):
      splashLanguages.map((lang,j)=>cell('s-'+j,'开屏图('+lang+')',!j)).join('');
  }
  function edit(r){
    const isNew=!r;
    const d=r?structuredClone(r):base(kind,0,'',0);draft=d;pending=0;
    if(isNew){
      d.id=kind+'-'+Date.now();d.created=utc5();d.start=d.end='';
      d.region=isBanner?'':'全部';d.audience=isBanner?'':'全部用户';
      d.rank=Math.max(0,...data[kind].map(item=>item.rank))+1;
    }else if(!isBanner&&d.audience==='全体用户')d.audience='全部用户';
    const name=isBanner?'Banner标题':'开屏标题',title=(isNew?'新增':'编辑')+(isBanner?'':'开屏');
    const address=(key,pre,label)=>field(label,`<div class="pa-address">${select(pre,['yaloka:///web_immersive?url=','https://','http://'],d[pre],'前缀选择','aria-label="'+label+'前缀"')}${input(key,d[key],'请输入'+label,'aria-label="'+label+'"')}</div>`);
    const main=field(name,input('title',d.title,'请输入'+name,'required aria-label="'+name+'"'),true)+
      field('展示时间',range('','展示时间',d,true),true)+
      (isBanner?'':field('展示时长',`<div class="pa-duration">${button('minus','−','','aria-label="减少数值"')}${input('duration',d.duration,'','type="number" required min="1" aria-label="展示时长"')}${button('plus','＋','','aria-label="增加数值"')} 秒</div>`,true))+
      field('展示对象',select('audience',isBanner?audiences:['全部用户','签约用户'],d.audience,'请选择展示对象','required aria-label="展示对象"'),true)+
      field('地区标识',select('region',regions,d.region,'请选择地区标识','required aria-label="地区标识"'),true)+
      (isBanner?field('活动分类',categoryOptions(d.category,true),true):'')+
      (isBanner?field('活动通知',['开启','关闭'].map(v=>`<label><input type="radio" name="notice" value="${v}" ${v===d.notice?'checked':''}> ${v}</label>`).join('')):'')+
      address('link','prefix','内容链接');
    const position=`<details class="pa-multi"><summary></summary><div>${positions.map(v=>`<label><input type="checkbox" name="position" value="${v}" ${d.position.includes(v)?'checked':''}>${v}</label>`).join('')}</div></details>`;
    const specific=isBanner?field('Banner位置',position,true)+address('long','longPrefix','长形Banner地址')+
       field('竖型Banner地址',input('vertical',d.vertical,'请输入竖型Banner地址','aria-label="竖型Banner地址"'))+'<div class="pa-hint"></div>':
       field('开屏H5链接',input('h5',d.h5,'请输入开屏H5链接','aria-label="开屏H5链接"'))+
       field('背景色',`<div class="pa-color"><input type="color" name="color" aria-label="背景色" value="${esc(d.color)}"><output>${esc(d.color)}</output></div>`);
    const order=isBanner?field('排序',input('rank',d.rank,'请输入排序','type="number" required aria-label="排序" '+(isNew?'disabled':'')),true):'';
    editor.innerHTML=shell('pa-editor',title,main+specific+'<div class="pa-images">'+uploadGrid()+'</div>'+order);
    editor.classList.toggle('pa-splash',!isBanner);
    if(isBanner)syncPositions();
    editor.showModal();$('.pa-body',editor).scrollTop=0;
    const form=$('form',editor);
    form.onsubmit=e=>{
      e.preventDefault();
      if(pending)return warn(editor,'请等待图片读取完成');
      const values=new FormData(form), record={...d};
      for(const [key,v] of values)if(typeof v==='string'&&key!=='position')record[key]=v.trim();
      if(!record.title){form.elements.title.focus();return warn(editor,'请填写标题')}
      for(const key of ['start','end'])if(record[key].length===16)record[key]+=':00';
      if(record.start>=record.end){form.elements.end.focus();return warn(editor,'结束时间必须晚于开始时间')}
      if(isBanner){
        record.position=values.getAll('position');
        if(!record.position.length){$('.pa-multi summary',editor).focus();return warn(editor,'请选择Banner位置')}
        record.rank=Number(record.rank);
      }else{
        if(!record.images['s-0']){ $('.pa-tile',editor).focus();return warn(editor,'请上传开屏图(简体)') }
        record.duration=Number(record.duration);
        if(record.audience==='全部用户')record.audience='全体用户';
      }
      for(const [key,pre] of [['link','prefix'],['long','longPrefix']]){
        if(record[pre]&&record[key]&&!record[key].startsWith(record[pre]))record[key]=record[pre]+record[key];
      }
      commit(editor,record,isNew);
    };
  }
  function syncPositions(){
    const selected=$$('input[name=position]:checked',editor).map(el=>el.value);
    const text=$('.pa-multi summary',editor);
    text.textContent=selected.join('、')||'请选择Banner位置';text.classList.toggle('pa-muted',!selected.length);
    const note=[];
    if(selected.includes('首页'))note.push('长形图片（首页场景）<br>长形背景图和长形前景图需为长形尺寸。');
    $('.pa-hint',editor).innerHTML=note.length?field('图片上传说明',note.join('<br>')):'';
  }
  editor.addEventListener('click',e=>{
    const multi=$('.pa-multi',editor);
    if(multi&&!multi.contains(e.target))multi.open=false;
    const b=e.target.closest('[data-pa]');if(!b)return;
    const slot=b.closest('.pa-upload'),op=b.dataset.pa;
    if(slot){
      const key=slot.dataset.key, file=$('input',slot);
      if(op==='file')file.click();
      if(op==='zoom')preview($('.pa-tile',slot).innerHTML,file.getAttribute('aria-label'));
      if(op==='clear'){delete draft.images[key];slot.outerHTML=upload(key,file.getAttribute('aria-label'))}
    }
    if(op==='plus'||op==='minus'){
      const duration=$('[name=duration]',editor);op==='plus'?duration.stepUp():duration.stepDown();
    }
  });
  editor.addEventListener('input',e=>{
    if(e.target.name==='color')$('output',editor).textContent=e.target.value;
    warn(editor,'');
  });
  editor.addEventListener('change',async e=>{
    const el=e.target;
    if(el.name==='position')syncPositions();
    if(el.type!=='file'||!el.files.length)return;
    const slot=el.closest('.pa-upload'),key=slot.dataset.key,original=draft;
    const file=el.files[0];el.value='';pending++;el.disabled=true;
    try{
      const src=await readImage(file);
      if(!slot.isConnected||original!==draft)return;
      draft.images[key]=src;slot.outerHTML=upload(key,el.getAttribute('aria-label'));warn(editor,'');
    }catch{if(slot.isConnected)warn(editor,'图片无法读取，请重新选择')}
    finally{el.disabled=false;if(original===draft)pending--}
  });
  editor.addEventListener('cancel',e=>{
    const open=$('.pa-multi[open]',editor);if(open){e.preventDefault();open.open=false}
  });
  window.addEventListener('hashchange',route);
  ready.then(()=>{
    // Preserve the previous two-row editor's order and stable Banner references.
    data.categories=data.categories.map((c,i)=>({
      kind:'categories',code:c.id==='user'?1:2,weight:data.categories.length-i,enabled:true,
      created:'2026-12-28T10:00:00',updated:'2026-12-28T10:00:00',...c
    })).sort(byWeight);
    // Old demo rows have no category. Apply the preview fallback in memory.
    for(const r of data.banner)if(!data.categories.some(c=>c.id===r.category))r.category='platform';
    route();
  });
})();
