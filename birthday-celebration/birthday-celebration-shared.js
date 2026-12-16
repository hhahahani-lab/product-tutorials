window.BirthdayCelebrationDemo = (() => {
  const hour = 3600000;
  // Local stand-in for the server's event settings, shared by both booking flows.
  const cakeDurationMinutes = 120;
  const cakeEnd = start => start + cakeDurationMinutes * 60000;
  const cakeOverlap = (a,b) => a < cakeEnd(b) && b < cakeEnd(a);
  const cakeDurationText = cakeDurationMinutes % 60
    ? cakeDurationMinutes + ' minutes'
    : cakeDurationMinutes / 60 + (cakeDurationMinutes === 60 ? ' hour' : ' hours');
  const demoNow = Date.parse('2026-12-14T10:00:00+05:00');
  const giftExamples=()=>[
    {id:'GR-1002',uid:'10001',plan:'Joy',count:2,used:0,operator:'运营账号',time:demoNow-12*hour},
    {id:'GR-1003',uid:'10001',plan:'Deluxe',count:1,used:0,operator:'运营账号',time:demoNow-10*hour}
  ];
  const accounts = {
    '10001':'12-18','10002':'12-23','10003':'',
    '20001':'12-16','20002':'12-20','20003':'12-24','20004':'12-21','20005':'12-22'
  };
  const roomManagers = {
    '88021':['10001','18001'], '88022':['10001','18002'], '88023':['10001','18003'],
    '88024':['10001','18001'], '88025':['10001','18004']
  };
  const localTime = value => new Date(value+5*hour).toISOString();
  const createdId = prefix => prefix+'-'+crypto.randomUUID();
  const isLinked = window.parent!==window && new URLSearchParams(location.search).has('linked');
  function publish(type,data) {
    if(isLinked)window.parent.postMessage({channel:'birthday-celebration-demo',type,data},'*');
  }
  function subscribe(receive) {
    if(!isLinked)return;
    window.addEventListener('message',event=>{
      if(event.source===window.parent&&event.data?.channel==='birthday-celebration-demo')receive(event.data.type,event.data.data);
    });
    publish('ready');
  }
  function bookingIssue({person,room,requester,start,birthday,now,hasPending,hasHosted,roomBusy}) {
    if(![person,room,requester].every(value=>/^\d+$/.test(value)))return 'id';
    if(!Number.isFinite(start)||start<=now)return 'time';
    if(!birthday)return 'birthday';
    if(localTime(start).slice(5,7)!==birthday.slice(0,2))return 'month';
    if(!roomManagers[room]?.includes(requester))return 'permission';
    if(hasPending)return 'pending';
    if(roomBusy)return 'busy';
    if(hasHosted)return 'hosted';
    return '';
  }
  return {hour,cakeEnd,cakeOverlap,cakeDurationText,giftExamples,demoNow,accounts,localTime,createdId,isLinked,publish,subscribe,bookingIssue};
})();
