{
const $=i=>document.getElementById(i), won=n=>n.toLocaleString('ko-KR')+'원';

/* ── 운영 정보: 여기 값만 바꾸면 화면과 요금이 함께 바뀝니다 ── */
const WEEKEND=40000, KID=.7, NO_DINNER=90000, SOLO=60000, MAX_NIGHTS=7;
const M8=[[0,0,2,1],[2,0,2,1],[0,1,1,2],[1,1,2,1],[1,2,2,1],[3,1,1,2],[0,3,2,1],[2,3,2,1]];
const M10=[...M8,[4,0,1,2],[4,2,1,2]];
const M6=[[0,0,2,1],[0,1,1,2],[0,3,2,1],[1,1,1,2],[2,0,1,2],[2,2,1,2]];
const at=(m,x,y)=>m.map(r=>[r[0]+x,r[1]+y,r[2],r[3]]);
const ROOMS=[
 {id:'garden',name:'정원 객실',price:320000,min:1,cap:3,size:'다다미 8장',view:'안뜰 정원',text:'미닫이문을 열면 이끼 낀 뜰과 석등이 바로 앞에 있습니다. 조용히 쉬기에 좋은 가장 아담한 방입니다.',
  mats:at(M8,1,0),wood:[[1,4,4,1,'툇마루']],box:[[0,0,1,2,'도코노마'],[0,2,1,2,'벽장'],[5,0,2,2,'욕실'],[5,2,2,2,'현관']]},
 {id:'valley',name:'계곡 객실',price:390000,min:2,cap:4,size:'다다미 10장',view:'계곡과 강',text:'깊은 툇마루가 계곡 쪽으로 나 있습니다. 해 질 무렵 산안개가 강을 따라 내려오는 모습이 보입니다.',
  mats:at(M10,1,0),wood:[[1,4,5,2,'넓은 툇마루']],box:[[0,0,1,2,'도코노마'],[0,2,1,2,'벽장'],[6,0,2,2,'욕실'],[6,2,2,2,'현관']]},
 {id:'onsen',name:'온천 객실',price:520000,min:2,cap:5,size:'다다미 14장, 방 두 칸',view:'전용 뜰',text:'방에 딸린 노천탕을 밤에도 새벽에도 쓸 수 있습니다. 방이 둘이라 가족이 함께 묵기에도 넉넉합니다.',
  mats:[...at(M8,1,0),...at(M6,5,0)],wood:[[1,4,4,1,'툇마루']],bath:[5.5,4.5,2,1.3],box:[[0,0,1,2,'도코노마'],[0,2,1,2,'벽장'],[8,0,1,2,'욕실'],[8,2,1,2,'현관'],[5,4,3,2.2,'']]}];
const MEALS=[{id:'full',name:'1박 2식',text:'가이세키 저녁과 아침 포함'},{id:'bb',name:'조식만',text:`1인 1박 ${won(NO_DINNER)} 할인`}];
/* 예약이 찬 날 예시. 실제 운영에서는 예약 시스템의 데이터로 바꿉니다 */
const full=(room,d)=>{const n=Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);return (n*7+{garden:3,valley:8,onsen:12}[room])%17<2};

/* ── 날짜 ── */
const key=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const day=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const add=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);
const nice=s=>{const d=day(s);return `${d.getMonth()+1}월 ${d.getDate()}일(${'일월화수목금토'[d.getDay()]})`};
const today=day(key(new Date())), last=add(today,180);
const list=(a,b)=>{const r=[];for(let d=day(a);key(d)<b;d=add(d,1))r.push(d);return r};
const peak=d=>d.getDay()===5||d.getDay()===6||(d.getMonth()===11&&d.getDate()===31);

let s={in:key(add(today,14)),out:'',room:'valley',ad:2,ch:0,meal:'full',m:0};
const room=()=>ROOMS.find(r=>r.id===s.room);
const open=(a,b,r=s.room)=>list(a,b).every(d=>!full(r,d));
const fit=r=>s.ad+s.ch>=r.min&&s.ad+s.ch<=r.cap;
const show=k=>{const d=day(k);s.m=Math.max(0,(d.getFullYear()-today.getFullYear())*12+d.getMonth()-today.getMonth())};
const setStay=(a,n)=>{s.in=a;s.out=key(add(day(a),n));show(a)};
for(let i=14;i<60;i++){const a=key(add(today,i));if(open(a,key(add(today,i+2)))){setStay(a,2);break}}

function price(){
  if(!s.in||!s.out)return null;
  const ns=list(s.in,s.out),p=room(),pk=ns.filter(peak).length;
  const base=p.price-(s.meal==='bb'?NO_DINNER:0),one=base*ns.length+pk*WEEKEND;
  const a=one*s.ad,c=Math.round(one*KID)*s.ch,solo=s.ad+s.ch===1?SOLO*ns.length:0;
  return{n:ns.length,pk,a,c,solo,total:a+c+solo};
}

/* ── 객실 평면도 ── */
const plan=r=>{
  const R=([x,y,w,h],c,sw=.03)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="#1d2225" stroke-width="${sw}"/>`;
  const T=([x,y,w,h,t])=>w<=1&&t.length>2?[...t].map((c,i)=>`<text x="${x+w/2}" y="${y+h/2+(i-(t.length-1)/2)*.38}">${c}</text>`).join(''):`<text x="${x+w/2}" y="${y+h/2}">${t}</text>`;
  const planks=([x,y,w,h])=>Array.from({length:Math.round(h*4)-1},(_,i)=>`<path d="M${x} ${y+(i+1)/4}h${w}" stroke="#8d7059" stroke-width=".015"/>`).join('');
  return `<svg viewBox="-.05 -.05 9.1 6.35" role="img" aria-label="${r.name} 평면도: ${r.size}"><g font-size=".34" text-anchor="middle" dominant-baseline="central" fill="#1d2225">`+
   r.box.map(b=>R(b,b[4]?'#e9ebea':'#c3cabd')).join('')+r.mats.map(m=>R(m,'#d5d9b9')).join('')+
   r.wood.map(w=>R(w,'#c9ab90')+planks(w)).join('')+
   (r.bath?R(r.bath,'#a77f5e',.04)+R([r.bath[0]+.16,r.bath[1]+.16,r.bath[2]-.32,r.bath[3]-.32],'#a9c0c9'):'')+
   r.box.filter(b=>b[4]).map(T).join('')+r.wood.map(w=>`<rect x="${w[0]+w[2]/2-w[4].length*.2}" y="${w[1]+w[3]/2-.24}" width="${w[4].length*.4}" height=".48" fill="#c9ab90"/>`+T(w)).join('')+
   (r.bath?T([...r.bath,'노천탕']):'')+'</g></svg>'};
$('roomlist').innerHTML=ROOMS.map(r=>`<article>${plan(r)}<h3>${r.name}</h3><p>${r.text}</p><dl><div><dt>넓이</dt><dd>${r.size}</dd></div><div><dt>인원</dt><dd>${r.min}–${r.cap}명</dd></div><div><dt>전망</dt><dd>${r.view}</dd></div></dl><p class="won">${won(r.price)} <small>1인 1박부터</small></p><button type="button" class="line" data-room="${r.id}">이 객실로 예약</button></article>`).join('');

/* ── 화면 그리기 ── */
$('pick').innerHTML=ROOMS.map(r=>`<label><input type="radio" name="room" id="r-${r.id}" value="${r.id}"><b>${r.name}</b><span id="n-${r.id}"></span></label>`).join('');
$('meal').innerHTML=MEALS.map(m=>`<label><input type="radio" name="meal" id="m-${m.id}" value="${m.id}"><b>${m.name}</b><span>${m.text}</span></label>`).join('');
$('q-n').innerHTML=Array.from({length:MAX_NIGHTS},(_,i)=>`<option value="${i+1}">${i+1}박</option>`).join('');
$('q-g').innerHTML=[1,2,3,4,5].map(n=>`<option value="${n}">${n}명</option>`).join('');
$('q-in').min=key(today);$('q-in').max=key(last);

function month(o){
  const f=new Date(today.getFullYear(),today.getMonth()+o,1),n=new Date(f.getFullYear(),f.getMonth()+1,0).getDate();
  let h=[...'일월화수목금토'].map(c=>`<span>${c}</span>`).join('');
  const picking=s.in&&!s.out;
  for(let i=1;i<=n;i++){
    const d=new Date(f.getFullYear(),f.getMonth(),i),k=key(d),out=picking&&k>s.in&&open(s.in,k);
    const past=d<today||d>last,fu=!past&&full(s.room,d),end=k===s.in||k===s.out,mid=s.out&&k>s.in&&k<s.out;
    h+=`<button type="button" data-d="${k}" ${past||(fu&&!out&&k!==s.out)?'disabled':''} class="${end?'end':mid?'mid':fu?'full':''}" ${i===1?`style="grid-column:${d.getDay()+1}"`:''} aria-label="${nice(k)}${k===s.in?' 체크인':k===s.out?' 체크아웃':fu?' 예약이 찬 날':''}" aria-pressed="${end}">${i}</button>`;
  }
  return `<div class="month"><h4>${f.getFullYear()}년 ${f.getMonth()+1}월</h4><div class="days">${h}</div></div>`;
}
let note='';
function draw(){
  const foc=document.activeElement?.dataset?.d;
  $('cal').innerHTML=month(s.m)+month(s.m+1);
  if(foc)document.querySelector(`#cal [data-d="${foc}"]`)?.focus({preventScroll:true});
  $('prev').disabled=s.m<=0;$('next').disabled=s.m>=5;
  const p=price();
  $('calmsg').textContent=note||(!s.in?'체크인 날짜를 골라 주세요':!s.out?'체크아웃 날짜를 골라 주세요':`${nice(s.in)} – ${nice(s.out)}, ${p.n}박`);
  $('ad').textContent=s.ad;$('ch').textContent=s.ch;
  document.querySelectorAll('[data-k]').forEach(b=>{const v=s[b.dataset.k]+ +b.dataset.d;b.disabled=v<(b.dataset.k==='ad'?1:0)||(+b.dataset.d>0&&s.ad+s.ch>=5)});
  ROOMS.forEach(r=>{const ok=fit(r),i=$('r-'+r.id);i.disabled=!ok;i.checked=r.id===s.room;
    $('n-'+r.id).textContent=!ok?`${r.min}–${r.cap}명 이용`:s.in&&s.out&&!open(s.in,s.out,r.id)?'선택한 날짜는 찼습니다':won(r.price)+'부터'});
  MEALS.forEach(m=>$('m-'+m.id).checked=m.id===s.meal);
  $('sum').replaceChildren(...rows(p));
  $('total').textContent=p?won(p.total):'날짜 선택 전';
  if(s.in)$('q-in').value=s.in;if(p)$('q-n').value=p.n;$('q-g').value=s.ad;
}
function rows(p,who){
  const r=[['객실',room().name]];
  if(s.in)r.push(['체크인',nice(s.in)+' 15:00']);if(s.out)r.push(['체크아웃',nice(s.out)+' 11:00']);
  r.push(['식사',MEALS.find(m=>m.id===s.meal).name]);
  if(p){r.push([`어른 ${s.ad}명, ${p.n}박`,won(p.a)]);if(s.ch)r.push([`어린이 ${s.ch}명, ${p.n}박`,won(p.c)]);if(p.solo)r.push(['1인 이용 추가',won(p.solo)]);if(p.pk&&!who)r.push(['주말·연말 요금',`${p.pk}박 포함`])}
  if(who)r.push(['합계',won(p.total)],...who);
  return r.map(([a,b])=>{const d=document.createElement('div'),t=document.createElement('dt'),v=document.createElement('dd');t.textContent=a;v.textContent=b;d.append(t,v);return d});
}
/* 인원에 맞지 않는 객실은 맞는 객실로, 찬 날짜는 다시 고르게 */
function settle(){
  note='';
  if(!fit(room())){s.room=ROOMS.find(fit).id;note=`인원에 맞춰 ${room().name}로 바꿨습니다`}
  if(s.in&&s.out&&!open(s.in,s.out)){s.in=s.out='';note=`${room().name}은 그 날짜가 찼습니다. 다른 날짜를 골라 주세요`}
  draw();
}

/* ── 조작 ── */
$('cal').addEventListener('click',e=>{const k=e.target.dataset.d;if(!k)return;note='';$('err').textContent='';
  if(s.in&&!s.out&&k>s.in){
    if(list(s.in,k).length>MAX_NIGHTS)note=`온라인 예약은 ${MAX_NIGHTS}박까지 됩니다`;
    else if(open(s.in,k))s.out=k;
    else{s.in=k;note='중간에 찬 날이 있어 체크인을 다시 잡았습니다'}
  }else{s.in=k;s.out=''}
  draw()});
$('prev').onclick=()=>{s.m--;draw()};$('next').onclick=()=>{s.m++;draw()};
document.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{s[b.dataset.k]+= +b.dataset.d;settle()});
$('pick').addEventListener('change',e=>{s.room=e.target.value;settle()});
$('meal').addEventListener('change',e=>{s.meal=e.target.value;draw()});
const reopen=()=>{$('done').hidden=true;$('form').hidden=false};
const go=()=>{reopen();$('book').scrollIntoView()};
$('roomlist').addEventListener('click',e=>{const id=e.target.dataset.room;if(!id)return;const r=ROOMS.find(x=>x.id===id);s.room=id;
  if(!fit(r)){s.ch=0;s.ad=Math.min(Math.max(s.ad,r.min),r.cap)}settle();go()});
$('quick').addEventListener('submit',e=>{e.preventDefault();s.ad=+$('q-g').value;s.ch=0;setStay($('q-in').value,+$('q-n').value);
  if(!fit(room())||!open(s.in,s.out)){const r=ROOMS.find(r=>fit(r)&&open(s.in,s.out,r.id));if(r)s.room=r.id}
  settle();go()});
/* 첫 화면 영상: 움직임 줄이기를 켠 기기에서는 멈춘 채로 시작 */
const film=$('film'),label=()=>{const t=film.paused?'재생':'멈춤';$('play').textContent=t;$('play').setAttribute('aria-label','영상 '+t)};
film.muted=true;film.onplay=film.onpause=label;
$('play').onclick=()=>film.paused?film.play().catch(label):film.pause();
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)film.play().catch(label);
$('menu').onclick=()=>$('menu').setAttribute('aria-expanded',$('nav').classList.toggle('on'));
$('nav').onclick=()=>{$('nav').classList.remove('on');$('menu').setAttribute('aria-expanded',false)};

const CHECK={name:v=>v.trim()?'':'이름을 적어 주세요',tel:v=>/^[\d\s+()-]{9,20}$/.test(v.trim())?'':'연락받으실 번호를 적어 주세요',mail:v=>/^\S+@\S+\.\S+$/.test(v.trim())?'':'이메일 주소를 확인해 주세요'};
const check=i=>{const m=CHECK[i]($(i).value);$(i+'-e').textContent=m;$(i).setAttribute('aria-invalid',!!m);$(i).setAttribute('aria-describedby',i+'-e');return !m};
Object.keys(CHECK).forEach(i=>$(i).addEventListener('input',()=>$(i).getAttribute('aria-invalid')==='true'&&check(i)));
$('form').addEventListener('submit',e=>{e.preventDefault();const p=price(),bad=Object.keys(CHECK).filter(i=>!check(i));
  $('err').textContent=!p?'체크인과 체크아웃 날짜를 골라 주세요.':bad.length?'예약하시는 분 정보를 확인해 주세요.':'';
  if(!p)return $('cal').scrollIntoView({block:'center'});if(bad.length)return $(bad[0]).focus();
  const who=[['이름',$('name').value],['휴대전화',$('tel').value],['이메일',$('mail').value]];if($('memo').value.trim())who.push(['요청 사항',$('memo').value]);
  $('donelist').replaceChildren(...rows(p,who));$('form').hidden=true;$('done').hidden=false;$('book').scrollIntoView();$('done').focus({preventScroll:true})});
$('again').onclick=go;

/* 새 버전이 올라와도 입력하던 내용을 유지 */
const F=['name','tel','mail','memo'],hot=window.claude?.hot;
const start=d=>{if(d?.s)s={...s,...d.s};F.forEach(i=>{if(d?.f?.[i])$(i).value=d.f[i]});draw()};
draw();
hot?.snapshot?.(()=>({s,f:Object.fromEntries(F.map(i=>[i,$(i).value]))}));
if(hot?.ready)hot.ready(start);else if(hot?.data)start(hot.data);
}
