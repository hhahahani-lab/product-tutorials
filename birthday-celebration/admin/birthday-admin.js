/* Mount the birthday celebration view inside the admin's existing .content. */
window.BirthdayCelebrationAdmin = (() => {
  'use strict';

  const HOUR = 3600000;
  const shared=window.BirthdayCelebrationDemo;
  const plans = {
    Basic: { lucky: false, regular: false },
    Joy: { lucky: true, regular: false },
    Deluxe: { lucky: true, regular: true }
  };
  const styles = ['Golden Wishes', 'Golden Birthday Cake', 'Golden Birthday Gift Box', 'Birthday Spotlight'];
  const regions = ['Saudi Arabia', 'United Arab Emirates', 'Egypt', 'Pakistan', 'Türkiye', 'Other'];
  const establishedMime = /^(image\/png|image\/jpeg|image\/webp)$/;
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  const formatTime = time => new Date(time + 5 * HOUR).toISOString().slice(0,16).replace('T',' ');
  const parseTime = value => Date.parse(value + '+05:00');
  const options = values => values.map(value => '<option>'+escape(value)+'</option>').join('');
  const numericId = value => /^[0-9]+$/.test(value);
  const labelValue = (label,value) => '<div><dt>'+label+'</dt><dd>'+escape(value)+'</dd></div>';

  function missingMaterials(record) {
    const materials = record.materials;
    const has = field => Boolean(materials[field]);
    let fields = ['banner'];
    if (plans[record.plan].lucky) fields.push('portrait', 'style');
    if (plans[record.plan].regular) fields.push('region', 'gender');
    return fields.filter(field => !has(field));
  }

  function mount(root, { sampleAssets = {}, operator = '运营账号', now: suppliedClock } = {}) {
    let clockValue=shared.demoNow;
    let clockAnchor=Date.now();
    const now=suppliedClock||(()=>clockValue+Date.now()-clockAnchor);
    const initialTime = now();
    const birthdays={...shared.accounts};
    const exampleAsset = (key, name) => sampleAssets[key] ? { url: sampleAssets[key], name } : null;
    const banner = exampleAsset('banner', '生日庆典 Banner.jpg');
    const portrait = exampleAsset('portrait', '寿星照片示例.png');
    const records = [
      { id:'BC-1001', birthday:'20001', room:'88021', requester:'10001', plan:'Basic', starts:parseTime('2026-12-16T15:00'), materials:{ banner }, source:'运营代约' },
      { id:'BC-1002', birthday:'20002', room:'88022', requester:'10001', plan:'Joy', starts:parseTime('2026-12-20T18:00'), materials:{ banner, portrait, style:styles[0] }, source:'用户预约' },
      { id:'BC-1003', birthday:'20003', room:'88023', requester:'10001', plan:'Deluxe', starts:parseTime('2026-12-24T20:00'), materials:{ banner, portrait, style:styles[3], region:regions[0], gender:'男' }, source:'用户预约' },
      { id:'BC-1004', birthday:'20004', room:'88024', requester:'18001', plan:'Joy', starts:initialTime+76*HOUR, materials:{}, source:'用户预约' },
      { id:'BC-1005', birthday:'20005', room:'88025', requester:'18004', plan:'Deluxe', starts:initialTime+101*HOUR, materials:{ banner, style:styles[2] }, source:'用户预约' }
    ].map(record => ({ ...record, birthdayDate:birthdays[record.birthday], status:'scheduled', funding:record.plan==='Basic'?'free':'coins', history: [{ text:record.source, operator:record.source==='运营代约'?operator:record.requester, time:initialTime-36*HOUR }] }));
    const grants = [...shared.giftExamples(),{ id:'GR-1001',uid:'18001', plan:'Joy', count:2, used:0, operator, time:initialTime-24*HOUR }];
    let currentPage = 1;
    const pageSize = 8;
    let view = 'records';
    let dialogContext;
    let previewAsset;
    let returnFocus;
    let toastTimer;
    const dialog = document.createElement('dialog');
    dialog.className = 'bca-dialog';
    dialog.setAttribute('aria-label','生日庆典操作');
    root.append(dialog);
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role','status');
    root.append(toast);
    root.classList.add('bca');

    const main = document.createElement('div');
    main.innerHTML = `
      <div class="pageHead">
        <div><h2>预约记录</h2><p>查看庆典排期和定制资料，开场时间统一使用 UTC+5。</p></div>
        <div class="bca-actions"><button class="btn" type="button" data-bca="grant">赠送套餐次数</button><button class="btn gold" type="button" data-bca="create">紧急代预约</button></div>
      </div>
      <div class="panel">
        <div class="tabs" aria-label="生日庆典管理">
          <button class="tabBtn active" type="button" data-bca="records">预约记录</button>
          <button class="tabBtn" type="button" data-bca="grants">赠送记录</button>
        </div>
        <form class="filterBar" data-bca-form="search">
          <label>用户 / 房间<input class="input" name="query" type="search" placeholder="寿星 UID / 预约人 UID / 房间 ID"></label>
          <label>开场日期从<input class="input" name="from" type="date"></label>
          <label>至<input class="input" name="to" type="date"></label>
          <label>套餐<select class="select" name="plan"><option value="">全部套餐</option>${options(Object.keys(plans))}</select></label>
          <label>预约状态<select class="select" name="status"><option value="">全部</option><option value="scheduled">已预约</option><option value="started">已开场</option><option value="missed">未开场</option><option value="cancelled">已取消</option></select></label>
          <label>定制资料<select class="select" name="materials"><option value="">全部</option><option value="ready">资料齐全</option><option value="missing">待补资料</option></select></label>
          <button class="btn gold">查询</button><button class="btn" type="button" data-bca="reset">重置</button>
        </form>
        <div class="tableWrap" data-bca-table></div>
        <div class="bca-pager" data-bca-pager></div>
      </div>`;
    root.prepend(main);

    let filters = {};
    function notify(message) {
      clearTimeout(toastTimer);
      toast.textContent=message;
      toast.classList.add('show');
      toastTimer=setTimeout(()=>toast.classList.remove('show'),2600);
    }

    function renderList() {
      const showingRecords=view==='records';
      main.querySelector('h2').textContent=showingRecords?'预约记录':'赠送记录';
      main.querySelector('.pageHead p').textContent=showingRecords?'查看庆典排期和定制资料，开场时间统一使用 UTC+5。':'查看按 UID 发放的套餐次数和使用情况。';
      main.querySelector('[data-bca-form="search"]').hidden=!showingRecords;
      for (const tab of main.querySelectorAll('.tabBtn')) {
        tab.classList.toggle('active',tab.dataset.bca===view);
        tab.setAttribute('aria-pressed',String(tab.dataset.bca===view));
      }

      const list=showingRecords?records.filter(record=>{
        const date=formatTime(record.starts).slice(0,10);
        const missing=missingMaterials(record).length>0;
        return (!filters.query||[record.birthday,record.room,record.requester].some(id=>id.includes(filters.query)))
          && (!filters.plan||record.plan===filters.plan)
          && (!filters.from||date>=filters.from)
          && (!filters.to||date<=filters.to)
          && (!filters.status||record.status===filters.status)
          && (!filters.materials||missing===(filters.materials==='missing'));
      }).sort((left,right)=>left.starts-right.starts):grants.slice().reverse();
      const pages=Math.max(1,Math.ceil(list.length/pageSize));
      currentPage=Math.min(currentPage,pages);
      const visible=list.slice((currentPage-1)*pageSize,currentPage*pageSize);
      const headings=showingRecords?['开场时间（UTC+5）','寿星 UID','房间 ID','预约人 UID','套餐','预约状态','定制资料','来源','操作']:['发放时间（UTC+5）','领取人 UID','套餐','发放次数','已用次数','剩余次数','操作人'];
      const rows=visible.map(item=>{
        if (!showingRecords) return '<tr>'+[formatTime(item.time),item.uid,item.plan,item.count,item.used,item.count-item.used,item.operator].map(value=>'<td>'+escape(value)+'</td>').join('')+'</tr>';
        const missing=missingMaterials(item).length;
        return '<tr>'+[formatTime(item.starts),item.birthday,item.room,item.requester,item.plan].map(value=>'<td>'+escape(value)+'</td>').join('')+
          '<td>'+statusLabel(item)+'</td><td><span class="badge '+(missing?'bca-missing':'bca-ready')+'">'+(missing?'待补资料':'资料齐全')+'</span></td>'+
          '<td>'+item.source+'</td><td><button class="bca-link" data-bca="view" data-id="'+item.id+'">查看资料</button></td></tr>';
      });
      main.querySelector('[data-bca-table]').innerHTML=rows.length?'<table class="table"><thead><tr>'+headings.map(heading=>'<th scope="col">'+heading+'</th>').join('')+'</tr></thead><tbody>'+rows.join('')+'</tbody></table>':'<div class="empty">'+(showingRecords?'没有符合条件的预约':'暂无赠送记录')+'</div>';
      main.querySelector('[data-bca-pager]').innerHTML='<span>共 '+list.length+' 条</span><div class="bca-actions"><button class="btn" data-bca="previous" '+(currentPage===1?'disabled':'')+'>上一页</button><span>'+currentPage+' / '+pages+'</span><button class="btn" data-bca="next" '+(currentPage===pages?'disabled':'')+'>下一页</button></div>';
    }

    function show(title, content, footer, context, centered=false) {
      const body='<div class="bca-body">'+content+'</div>';
      dialogContext=context;
      dialog.classList.toggle('bca-confirmation',centered);
      dialog.setAttribute('aria-label',title);
      dialog.innerHTML='<header><h2>'+title+'</h2><button class="btn" type="button" data-bca="close" aria-label="关闭">×</button></header>'+body+'<footer>'+footer+'</footer>';
      if (!dialog.open) {
        returnFocus=document.activeElement;
        dialog.showModal();
      }
      dialog.querySelector('input:not([type=file]),select,header button').focus();
    }
    const dismiss='<button class="btn" type="button" data-bca="close">关闭</button>';
    const cancel='<button class="btn" type="button" data-bca="close">取消</button>';
    const save=(label,form)=>'<button class="btn gold" form="'+form+'">'+label+'</button>';

    function materialFigure(title,asset,key) {
      if (!asset) return '<figure class="'+(key==='banner'?'bca-wide':'')+'"><figcaption><strong>'+title+'</strong><span class="bca-note">未提交</span></figcaption></figure>';
      const href=escape(asset.url), name=escape(asset.name);
      return '<figure class="'+(key==='banner'?'bca-wide':'')+'"><img src="'+href+'" alt="'+title+'"><figcaption><strong>'+title+'</strong><span><button type="button" aria-label="预览'+title+'" data-bca="preview" data-key="'+key+'">预览</button> <a href="'+href+'" download="'+name+'" aria-label="下载'+title+'">下载</a></span></figcaption></figure>';
    }

    function statusLabel(record){
      return {scheduled:'已预约',started:'已开场',missed:'未开场',cancelled:'已取消'}[record.status]||'已预约';
    }
    function fundingLabel(record){
      return {free:'免费套餐',gifted:'赠送权益 · 0 金币',coins:'金币支付',manual:'运营代约登记'}[record.funding]||'—';
    }
    function openRecord(record) {
      const { materials } = record;
      const plan=plans[record.plan];
      const images=materialFigure('生日 Banner',materials.banner,'banner')+(plan.lucky?materialFigure('寿星照片',materials.portrait,'portrait'):'');
      const configuration=(plan.lucky?labelValue('幸运礼物款式',materials.style||'未提交'):'')+
        (plan.regular?labelValue('常规礼物国家 / 地区',materials.region||'未提交')+labelValue('常规礼物人偶性别',materials.gender||'未提交'):'');
      const history=record.history.map(item=>'<li>'+escape(item.text)+' · '+escape(item.operator)+' · '+formatTime(item.time)+'</li>').join('');
      show('预约详情',`
        <section class="bca-block"><h3>预约信息</h3><dl class="bca-meta">${labelValue('预约编号',record.id)}${labelValue('开场时间（UTC+5）',formatTime(record.starts))}${labelValue('自助提交截止（UTC+5）',formatTime(record.starts-24*HOUR))}${labelValue('寿星 UID',record.birthday)}${labelValue('活动房间 ID',record.room)}${labelValue('预约人 UID',record.requester)}${labelValue('套餐',record.plan)}${labelValue('预约来源',record.source)}${labelValue('预约状态',statusLabel(record))}${labelValue('支付方式',fundingLabel(record))}${record.entitlementUid?labelValue('扣减权益 UID',record.entitlementUid):''}</dl></section>
        <section class="bca-block"><h3>定制资料</h3><div class="bca-materials">${images}</div>${configuration?'<dl class="bca-meta" style="margin-top:10px">'+configuration+'</dl>':''}</section>
        <section class="bca-block"><h3>操作记录（UTC+5）</h3><ul class="bca-log">${history}</ul></section>`,
      dismiss+(record.status==='cancelled'?'':'<button class="btn gold" type="button" data-bca="edit">补充 / 更新资料</button>'),{ type:'detail',record });
    }

    function selectField(name,label,values,existing) {
      return '<label>'+label+'<select class="select" name="'+name+'"><option value="">请选择</option>'+values.map(value=>'<option '+(existing===value?'selected':'')+'>'+escape(value)+'</option>').join('')+'</select></label>';
    }

    function materialFields(planName,materials={}) {
      const plan=plans[planName];
      const upload=(field,label)=>'<label class="bca-wide">'+label+'<input type="file" name="'+field+'" accept="image/png,image/jpeg,image/webp">'+(materials[field]?'<span class="bca-note">当前文件 '+escape(materials[field].name)+'</span>':'')+'</label>';
      return upload('banner','生日 Banner')+(plan.lucky?upload('portrait','寿星照片')+selectField('style','幸运礼物款式',styles,materials.style):'')+
        (plan.regular?selectField('region','常规礼物国家 / 地区',regions,materials.region)+selectField('gender','常规礼物人偶性别',['男','女'],materials.gender):'');
    }

    function openEdit(record) {
      show('补充 / 更新定制资料','<form id="bca-edit" data-bca-form="edit"><p class="bca-note">'+escape(record.id)+' · '+escape(record.plan)+' · '+formatTime(record.starts)+' (UTC+5)</p><div class="bca-fields">'+materialFields(record.plan,record.materials)+'</div><p class="bca-error" role="alert"></p></form>',
        '<button class="btn" type="button" data-bca="detail">返回详情</button>'+save('保存资料','bca-edit'),{ type:'edit',record });
    }

    function openCreate() {
      show('紧急代预约',`<form id="bca-create" data-bca-form="create">
        <div class="bca-fields">
          <label>寿星 UID<input class="input" name="birthday" inputmode="numeric" required></label>
          <label>活动房间 ID<input class="input" name="room" inputmode="numeric" required></label>
          <label>预约人 UID<input class="input" name="requester" inputmode="numeric" required></label>
          <label>开场时间（UTC+5）<input class="input" name="starts" type="datetime-local" required></label>
          <label>套餐<select class="select" name="plan">${options(Object.keys(plans))}</select></label>
          <label>使用赠送次数的 UID<input class="input" name="entitlementUid" inputmode="numeric" placeholder="选填"></label>
        </div>
        <p class="bca-note">支持开场前不足 24 小时的预约。定制资料可一起添加，也可稍后补充。示例可用寿星 UID 10002、预约人 UID 10001、房间 ID 88021。</p>
        <section class="bca-block"><h3>定制资料</h3><div class="bca-fields" data-bca-material-fields>${materialFields('Basic')}</div></section>
        <p class="bca-error" role="alert"></p></form>`,cancel+save('确认预约','bca-create'),{type:'create'});
    }

    function openGrant() {
      show('赠送套餐次数',`<form id="bca-grant" data-bca-form="grant">
        <div class="bca-fields"><label class="bca-wide">领取人 UID<input class="input" name="uid" inputmode="numeric" required></label>
        <label>付费套餐<select class="select" name="plan">${options(['Joy','Deluxe'])}</select></label>
        <label>赠送次数<input class="input" name="count" type="number" min="1" step="1" required></label></div>
        <p class="bca-error" role="alert"></p></form>`,cancel+save('确认赠送','bca-grant'),{type:'grant'},true);
    }

    function materialValues(form,planName,previous={}) {
      const plan=plans[planName], materials={...previous};
      const keys=plan.lucky?['banner','portrait']:['banner'];
      for (const name of keys) {
        const file=form.elements[name].files[0];
        if (file&&!establishedMime.test(file.type)) throw new Error('请上传 PNG、JPG 或 WebP 图片。');
      }
      for (const name of keys) {
        const file=form.elements[name].files[0];
        if (file) materials[name]={ url:URL.createObjectURL(file), name:file.name, file };
      }
      if (plan.lucky) materials.style=form.elements.style.value;
      if (plan.regular) {
        materials.region=form.elements.region.value;
        materials.gender=form.elements.gender.value;
      }
      return materials;
    }

    function recordAction(record,text) {
      record.history.unshift({ text,operator,time:now() });
    }

    function saveCreate(form) {
      const fields=new FormData(form);
      const birthday=fields.get('birthday').trim(), room=fields.get('room').trim(), requester=fields.get('requester').trim();
      const plan=fields.get('plan'), entitlementUid=fields.get('entitlementUid').trim();
      const starts=parseTime(fields.get('starts'));
      const birthdayDate=birthdays[birthday];
      const eventYear=Number.isFinite(starts)?shared.localTime(starts).slice(0,4):'';
      const issue=shared.bookingIssue({person:birthday,room,requester,start:starts,birthday:birthdayDate,now:now(),
        roomBusy:records.some(row=>!['cancelled','missed'].includes(row.status)&&row.room===room&&shared.cakeOverlap(row.starts,starts)),
        hasPending:records.some(row=>row.birthday===birthday&&row.status==='scheduled'&&row.starts>now()),
        hasHosted:records.some(row=>row.birthday===birthday&&row.status==='started'&&shared.localTime(row.starts).slice(0,4)===eventYear&&row.birthdayDate===birthdayDate)});
      const messages={busy:'同一房间该时段已有庆典，请更换时间。',id:'寿星 UID、房间 ID 和预约人 UID 均需填写数字。',time:'请选择未来的开场时间。',birthday:'该寿星尚未登记生日，或不在演示账号范围内。',month:'请选择寿星生日月内的开场时间。',permission:'该预约人无权管理此活动房间。',pending:'这位寿星已有一条有效预约。',hosted:'这位寿星已使用本轮庆典次数。'};
      if(issue)throw new Error(messages[issue]);
      const grant=entitlementUid&&grants.find(item=>item.uid===entitlementUid&&item.plan===plan&&item.used<item.count);
      if (entitlementUid&&!grant) throw new Error('该 UID 没有此套餐的可用赠送次数。');
      const materials=materialValues(form,plan);
      const record={id:shared.createdId('BC'),birthday,birthdayDate,room,requester,plan,starts,materials,source:'运营代约',entitlementUid,status:'scheduled',funding:grant?'gifted':plan==='Basic'?'free':'manual',history:[]};
      if (grant) {grant.used++;shared.publish('grant',grant);}
      recordAction(record,grant?'紧急代预约 · 使用 1 次赠送权益':'紧急代预约');
      records.push(record);
      shared.publish('book',record);
      if(Object.keys(materials).length)shared.publish('adminMaterial',{id:record.id,materials});
      renderList();
      openRecord(record);
      notify('预约已创建');
    }

    root.addEventListener('click',event=>{
      const action=event.target.closest('[data-bca]');
      if (!action) return;
      const name=action.dataset.bca;
      const record=dialogContext?.record;
      if (name==='records'||name==='grants') {view=name;currentPage=1;renderList();}
      if (name==='reset') {main.querySelector('[data-bca-form="search"]').reset();filters={};currentPage=1;renderList();}
      if (name==='previous'||name==='next') {currentPage+=name==='next'?1:-1;renderList();}
      if (name==='view') openRecord(records.find(row=>row.id===action.dataset.id));
      if (name==='create') openCreate();
      if (name==='grant') openGrant();
      if (name==='edit') openEdit(record);
      if (name==='detail') openRecord(record);
      if (name==='close') dialog.close();
      if (name==='preview') {
        previewAsset=record.materials[action.dataset.key];
        if (previewAsset) show('图片预览','<img class="bca-preview" src="'+escape(previewAsset.url)+'" alt="'+escape(previewAsset.name)+'">','<button class="btn" data-bca="detail">返回详情</button><a class="btn gold" href="'+escape(previewAsset.url)+'" download="'+escape(previewAsset.name)+'">下载原图</a>',{type:'preview',record});
      }
    });

    root.addEventListener('change',event=>{
      const form=event.target.form;
      if (form?.dataset.bcaForm!=='create'||event.target.name!=='plan') return;
      const container=form.querySelector('[data-bca-material-fields]');
      const priorFields=[...container.querySelectorAll('input,select')];
      container.innerHTML=materialFields(event.target.value);
      for (const field of priorFields) {
        const replacement=container.querySelector('[name="'+field.name+'"]');
        if (!replacement) continue;
        if (field.type==='file'&&field.files.length) replacement.replaceWith(field);
        else if (field.tagName==='SELECT') replacement.value=field.value;
      }
    });

    root.addEventListener('submit',event=>{
      const form=event.target;
      if (!form.dataset.bcaForm) return;
      event.preventDefault();
      if (form.dataset.bcaForm==='search') {
        const nextFilters=Object.fromEntries(new FormData(form));
        nextFilters.query=nextFilters.query.trim();
        if (nextFilters.from&&nextFilters.to&&nextFilters.from>nextFilters.to) {notify('开始日期须早于或等于结束日期');return;}
        filters=nextFilters;
        currentPage=1;renderList();return;
      }
      const error=form.querySelector('.bca-error');
      error.textContent='';
      try {
        if (form.dataset.bcaForm==='create') saveCreate(form);
        if (form.dataset.bcaForm==='edit') {
          const record=dialogContext.record;
          if(record.status==='cancelled')throw new Error('该预约已取消，无法更新资料。');
          const prior=record.materials;
          record.materials=materialValues(form,record.plan,prior);
          for (const key of ['banner','portrait']) {
            if (prior[key]?.url.startsWith('blob:')&&prior[key]!==record.materials[key]) URL.revokeObjectURL(prior[key].url);
          }
          recordAction(record,'更新定制资料');
          shared.publish('adminMaterial',{id:record.id,materials:record.materials});
          renderList();
          openRecord(record);
          notify('定制资料已保存');
        }
        if (form.dataset.bcaForm==='grant') {
          const uid=form.elements.uid.value.trim(), count=form.elements.count.valueAsNumber;
          if (!numericId(uid)||!Number.isSafeInteger(count)||count<1) throw new Error('请输入数字 UID 和有效赠送次数。');
          const grant={id:shared.createdId('GR'),uid,plan:form.elements.plan.value,count,used:0,operator,time:now()};
          grants.push(grant);
          shared.publish('grant',grant);
          view='grants';currentPage=1;renderList();dialog.close();notify('套餐次数已赠送');
        }
      } catch (failure) {
        error.textContent=failure.message;
      }
    });
    dialog.addEventListener('close',()=>{if(returnFocus?.isConnected)returnFocus.focus();});
    shared.subscribe((type,data)=>{
      if(type==='birthday')birthdays[data.uid]=data.birthday;
      if(type==='grant'){
        const index=grants.findIndex(item=>item.id===data.id);
        if(index<0)grants.push(data);else grants[index]=data;
      }
      if(type==='book'&&!records.some(item=>item.id===data.id))records.push(data);
      if(type==='bookingStatus'||type==='userMaterial'){
        const record=records.find(item=>item.id===data.id);
        if(!record)return;
        if(type==='bookingStatus'){
          if(data.time>now()){clockValue=data.time;clockAnchor=Date.now()}
          record.status=data.status;
          record.history.unshift({text:data.status==='cancelled'?('用户取消预约'+(record.funding==='gifted'?'（赠送次数不返还）':record.funding==='coins'?'（金币不退）':'')):data.status==='missed'?'房间未开放，未消耗庆典次数':'庆典开场',operator:data.operator,time:data.time});
        }else{
          const key=data.kind==='banner'?'banner':'portrait';
          if(data.file){
            const old=record.materials[key];
            if(old?.url.startsWith('blob:'))URL.revokeObjectURL(old.url);
            record.materials[key]={url:URL.createObjectURL(data.file),name:data.file.name,file:data.file};
          }
          if(key==='portrait'){
            record.materials.style=data.style;
            if(record.plan==='Deluxe'){
              record.materials.region=data.region;
              record.materials.gender={Male:'男',Female:'女'}[data.gender]||data.gender;
            }
          }
          record.history.unshift({text:'用户提交定制资料',operator:data.requester,time:data.time});
        }
        if(dialog.open&&dialogContext?.type==='detail'&&dialogContext.record===record)openRecord(record);
      }
      renderList();
    });
    shared.publish('bookingSnapshot',records);
    for(const grant of grants)shared.publish('grant',grant);
    renderList();
  }

  return { mount };
})();
