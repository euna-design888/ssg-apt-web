// 사주 공용 계산: 음력 변환·일진·관계 판정·입력 저장. 외부 파일 없이 돌아감.
// 음력·절기 숫자: 한국천문연구원 월력 자료 (정리본 urstory/manseryeok-js, MIT License, Copyright (c) urstory)
// 토정비결 작괘 수: 한국민족문화대백과 작괘법 + molpass/mcp-tojeong (MIT License, Copyright (c) 2026 Lee, JungHoon)
const L0=1899, LJ0=2414696;
const LT='ad5 116d2 752 ea5 b64a 64b a9b 9556 56a b59 5752 752 db25 b25 a4b b29b aad 56a 4b69 ba9 fb52 d92 d25 ba4d 956 2b5 95ad 6d4 da9 5d92 e92 cd26 527 a57 b2b6 ada 6d4 6ea9 749 f693 a93 52b ca5b 96d b6a 9b54 ba4 b49 5a93 a95 f52b 52d aad b56a db2 da4 7d49 d4a 11a95 a96 556 cab5 ad5 6d2 8ea5 ea5 e4a 6c96 a9b f556 56a b59 b752 752 725 964b a4b 112ab 2ad 56b cb69 da9 d92 9b25 d25 15a4d a56 2b6 d5ad 6d4 da9 bd92 e92 d26 6a56 a57 112b6 b5a 6d4 aec9 749 693 9527 52b a5b 555a 36a fb55 ba4 b49 ba93 a95 52d 6a5d aad 135aa 5d2 da5 bd4a d4a a95 952d 556 ab5 55aa 6d2 cea5 ea5 e4a ac96 c9b 55a 6ad5 b69 17752 752 b25 d64b a4b 4ab a55b 56d b69 5b52 d92 fd25 d25 a4d b4ad 2b6 5b5'.split(' ').map(x=>parseInt(x,16)); // 해마다: 윤달<<13 | 큰달(30일) 비트
const TERMS={2026:'01051723 01201045 02040502 02190052 03052259 03202346 04050340 04201039 05052049 05210937 06060048 06211725 07071057 07230413 08072043 08231119 09072341 09230905 10081529 10231838 11071852 11221623 12071153 12220550',2027:'01052310 01201630 02041046 02190633 03060440 03210525 04050917 04201618 05060225 05211518 06060626 06212311 07071637 07231005 08080227 08231714 09080528 09231502 10082117 10240033 11080039 11222216 12071738 12221142',2028:'01060455 01202222 02041631 02191226 03051025 03201117 04041503 04192209 05050812 05202110 06051216 06210502 07062230 07221554 08070821 08222301 09071122 09222045 10080309 10230613 11070627 11220354 12062325 12211720'}; // MMDDhhmm (한국시간)
export const TERM_N=['소한','대한','입춘','우수','경칩','춘분','청명','곡우','입하','소만','망종','하지','소서','대서','입추','처서','백로','추분','한로','상강','입동','소설','대설','동지'];
export const ST='甲乙丙丁戊己庚辛壬癸', STK='갑을병정무기경신임계', BR='子丑寅卯辰巳午未申酉戌亥', BRK='자축인묘진사오미신유술해';
export const ELN=['나무','불','흙','쇠','물'], ELH=['木','火','土','金','水'], ELC=['#1f8a5b','#c8402f','#c08a12','#6f7a94','#2a6fc2'];
export const BREL=[4,2,0,0,2,1,1,2,3,3,2,4];
export const BRM=[9,5,0,1,4,2,3,5,6,7,4,8]; // 지지의 본기 천간
export const ANIMAL=['쥐','소','호랑이','토끼','용','뱀','말','양','원숭이','닭','개','돼지'];
export const ZE=['🐭','🐮','🐯','🐰','🐲','🐍','🐴','🐑','🐵','🐔','🐶','🐷'];
export const TG=['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'];
export const pad=n=>String(n).padStart(2,'0');
export const mod=(a,n)=>((a%n)+n)%n;

// ---- 날짜 ----
export const jdn=(y,m,d)=>Math.round(Date.UTC(y,m-1,d)/864e5)+2440588;
export const fromJd=j=>{const t=new Date((j-2440588)*864e5);return{year:t.getUTCFullYear(),month:t.getUTCMonth()+1,day:t.getUTCDate(),dow:t.getUTCDay()}};
export const validSolar=(y,m,d)=>{const t=fromJd(jdn(y,m,d));return t.month===m&&t.day===d};
export const todayJd=()=>{const t=new Date(Date.now()+9*36e5);return jdn(t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate())}; // 한국 날짜
const YS=[];{let j=LJ0;for(const v of LT){YS.push(j);j+=months(v).reduce((a,m)=>a+m.n,0)}YS.push(j)}
function months(v){
  const lp=v>>13,o=[];
  for(let i=0,m=1;m<=12;m++){o.push({m,leap:false,n:v>>i++&1?30:29});if(m===lp)o.push({m,leap:true,n:v>>i++&1?30:29})}
  return o;
}
export function lunarMonth(y,m,leap=false){
  const v=LT[y-L0];if(v===undefined)return null;
  let j=YS[y-L0];
  for(const x of months(v)){if(x.m===m&&x.leap===!!leap)return{jd:j,n:x.n};j+=x.n}
  return null;
}
// 음력 → 양력. 없는 날짜면 null
export function toSolar(y,m,d,leap){const x=lunarMonth(y,m,leap);return x&&d>=1&&d<=x.n?fromJd(x.jd+d-1):null}
export function toLunar(jd){
  if(jd<LJ0||jd>=YS[YS.length-1])return null;
  let i=YS.findIndex(s=>s>jd)-1,j=YS[i];
  for(const x of months(LT[i])){if(jd<j+x.n)return{year:L0+i,month:x.m,day:jd-j+1,leap:x.leap,n:x.n};j+=x.n}
}
export const dayGz=jd=>mod(jd+49,60);
export const yearGz=y=>mod(y-4,60);
export const gz=n=>STK[n%10]+BRK[n%12];
export const gzh=n=>ST[n%10]+BR[n%12];
// 그 날짜에 드는 절기 (2026~2028년만)
export function termOn(y,m,d){const i=(TERMS[y]||'').split(' ').findIndex(t=>t.slice(0,4)===pad(m)+pad(d));return i<0?null:TERM_N[i]}
export function termsOf(y){return(TERMS[y]||'').split(' ').map((t,i)=>({name:TERM_N[i],month:+t.slice(0,2),day:+t.slice(2,4),hh:t.slice(4,6),mm:t.slice(6,8)}))}
export const isFree=l=>l.day%10===9||l.day%10===0; // 손없는날: 음력 끝자리 9·0

// ---- 관계 ----
export const tenGod=(ds,s)=>mod((s>>1)-(ds>>1),5)*2+(ds%2===s%2?0:1);
export const tenGodB=(ds,b)=>tenGod(ds,BRM[b]);
const P=(...a)=>new Set(a);
const HY=P('2-5','5-8','2-8','1-10','7-10','1-7','0-3'),WO=P('0-7','1-6','2-9','3-8','4-11','5-10'),HA=P('0-7','1-6','2-5','3-4','8-11','9-10'),PA=P('0-9','1-4','2-11','3-6','5-8','7-10');
export function brRel(a,b){
  const k=Math.min(a,b)+'-'+Math.max(a,b);
  if(a===b)return'same';if(Math.abs(a-b)===6)return'chung';if((a+b)%12===1)return'yuk';if(a%4===b%4)return'sam';
  if(HY.has(k))return'hyung';if(WO.has(k))return'won';if(HA.has(k))return'hae';if(PA.has(k))return'pa';return'none';
}
export const REL_N={same:'같은 글자',chung:'충',yuk:'육합',sam:'삼합',hyung:'형',won:'원진',hae:'해',pa:'파',none:'평온'};

// 신살: 천을귀인은 일간, 도화·역마·화개는 일지 삼합 기준 (ssaju 0.2.0의 역마살은 충 글자를 돌려줘서 직접 계산, 2026-12-28)
const GUI=[[1,7],[0,8],[9,11],[9,11],[1,7],[0,8],[1,7],[2,6],[3,5],[3,5]];
export const salsOf=(ds,db,b)=>[GUI[ds].includes(b)&&'천을귀인',[9,6,3,0][db%4]===b&&'도화살',[2,11,8,5][db%4]===b&&'역마살',[4,1,10,7][db%4]===b&&'화개살'].filter(Boolean);

// 서머타임(1948~51·55~60·87~88)과 옛 표준시(1954~61, 30분 느림): 그때 시계와 지금 시계가 다르면 안내 글. 기간표는 브라우저 시간대 자료
export function clockNote(hour,s){
  if(hour<0)return'';
  const[h,m]=new Date(Date.UTC(s.year,s.month-1,s.day,3)).toLocaleTimeString('en-GB',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit'}).split(':').map(Number),n=h*60+m-720;
  if(!n||n%30)return'';
  const q=Math.abs(n)===60?'1시간':'30분';
  return`이때는 ${h>=12?'서머타임이라 ':''}시계가 지금보다 ${q} ${n>0?'빨랐':'느렸'}어요. 태어난 시각에${n>0?'서':''} ${q}을 ${n>0?'뺀':'더한'} 시간으로 골라 주세요. 이미 맞춰 고르셨다면 그대로 두시면 돼요.`;
}

// ---- 토정비결 작괘 ----
const SUN=[9,8,7,6,5,9,8,7,6,5],SUNB=[9,8,7,6,5,4,9,8,7,6,5,4],JU=[11,10,9,8,7,11,10,9,8,7],JUB=[9,11,8,8,11,7,7,11,10,10,11,9];
export function tojeong(lun,year){ // lun={year,month,day} 음력 생일(윤달생은 평달로 봄), year=운세 보는 해
  const x=lunarMonth(year,lun.month),day=Math.min(lun.day,x.n),age=year-lun.year+1;
  const Y=yearGz(year),M=mod((year-4)%10*12+lun.month+1,60),D=dayGz(x.jd+day-1);
  const r=(a,n)=>a%n||n;
  return{age,Y,M,D,n:x.n,day,clamped:day!==lun.day,
    sang:r(age+JU[Y%10]+JUB[Y%12],8),jung:r(x.n+SUN[M%10]+SUNB[M%12],6),ha:r(day+SUN[D%10]+JUB[D%12],3)};
}

// ---- 입력값: 이 탭(sessionStorage), '기억하기'를 켜면 이 기기(localStorage)에만 ----
const KEY='saju_input';
const okv=v=>v&&['f','m'].includes(v.g)&&/^\d{4}-\d\d-\d\d$/.test(v.date)&&['solar','lunar'].includes(v.cal)&&Number.isInteger(v.hour)&&v.hour>=-1&&v.hour<=12;
export function getInput(){
  for(const s of['sessionStorage','localStorage'])try{const v=JSON.parse(window[s].getItem(KEY)||'null');if(okv(v))return v}catch(_){}
  try{const v=JSON.parse(window.name);if(okv(v)){window.name='';return v}}catch(_){}
  return null;
}
export function setInput(v,keep){
  const t=JSON.stringify(v);
  try{sessionStorage.setItem(KEY,t)}catch(_){window.name=t} // 저장이 막힌 브라우저: 다음 화면까지만 창 이름으로 넘김
  try{keep?localStorage.setItem(KEY,t):localStorage.removeItem(KEY)}catch(_){}
}
export function birth(v){ // 입력값 → 양력·음력·날짜번호. 없는 날짜면 null
  const [y,m,d]=v.date.split('-').map(Number);
  if(v.cal==='solar'&&!validSolar(y,m,d))return null;
  const s=v.cal==='lunar'?toSolar(y,m,d,v.leap):{year:y,month:m,day:d};
  if(!s)return null;
  const jd=jdn(s.year,s.month,s.day);
  // 23:30 이후 출생은 다음 날 일주 (ssaju와 같은 기준)
  return{solar:s,lunar:toLunar(jd),jd,dg:dayGz(jd+(v.hour===12?1:0))};
}
export const HM=h=>h===12?[23,45]:h===0?[0,45]:h>0?[h*2,30]:[12,0];
export const birthText=(v,b)=>`${v.date.replace(/-/g,'.')} ${v.cal==='lunar'?`음력${v.leap?' 윤달':''} (양력 ${b.solar.year}.${pad(b.solar.month)}.${pad(b.solar.day)})`:'양력'}`;

// ---- 화면 도우미 ----
export const $=id=>document.getElementById(id);
export const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const zimg=(i,c='')=>`<img class="zi ${c}" src="z${i}.webp" alt="" width="320" height="320" decoding="async">`;
export const track=(e,p)=>{try{gtag('event',e,p||{})}catch(_){}};
// 화면에 보이는 광고 칸만 채움 (숨은 칸에 넣으면 애드센스 오류)
export function pushAds(){document.querySelectorAll('ins.adsbygoogle:not([data-pushed])').forEach(a=>{if(!a.offsetWidth)return;a.dataset.pushed=1;try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(_){}})}
// 입력 폼을 붙이고, 값이 이미 있으면 바로 결과를 그림. show(v,b)가 결과를 그림
export function bindForm(show,{go}={}){
  const f=$('sform'),err=$('ferr'),d8=$('f-date'),saved=getInput();
  d8.addEventListener('input',()=>{const n=d8.value.replace(/\D/g,'').slice(0,8);d8.value=[n.slice(0,4),n.slice(4,6),n.slice(6)].filter(Boolean).join('.')});
  if(saved){
    d8.value=saved.date.replace(/-/g,'.');$('f-hour').value=saved.hour;
    f.elements.cal.value=saved.cal==='lunar'?(saved.leap?'leap':'lunar'):'solar';if(saved.g)f.elements.g.value=saved.g;
    try{$('f-keep').checked=!!localStorage.getItem(KEY)}catch(_){}
  }
  const bad=(t,el)=>{err.textContent=t;el&&el.focus()};
  f.addEventListener('submit',async e=>{
    e.preventDefault();err.textContent='';
    const n=d8.value.replace(/\D/g,''),y=+n.slice(0,4),c=f.elements.cal.value;
    if(n.length!==8)return bad('생년월일 8자리를 넣어 주세요. 예: 19680315',d8);
    if(y<1920)return bad('1920년 이후 생일부터 볼 수 있어요',d8);
    if(y>fromJd(todayJd()).year)return bad('아직 오지 않은 날짜예요. 태어난 해를 확인해 주세요',d8);
    if(!f.elements.g.value)return bad('성별을 골라 주세요. 10년 운의 방향이 달라져요',f.elements.g[0]);
    const v={g:f.elements.g.value,cal:c==='solar'?'solar':'lunar',leap:c==='leap',date:`${n.slice(0,4)}-${n.slice(4,6)}-${n.slice(6)}`,hour:+$('f-hour').value};
    const b=birth(v);
    if(!b)return bad(c==='leap'?'그 해에는 그 윤달 날짜가 없어요. 음력 평달인지 확인해 주세요':'달력에 없는 날짜예요. 월·일을 확인해 주세요',d8);
    if(b.jd>todayJd())return bad('아직 오지 않은 날짜예요. 월·일을 확인해 주세요',d8);
    setInput(v,$('f-keep').checked);track('saju_submit',{page:location.pathname});
    if(go){location.href=go;return}
    if(!await draw(v,b))return;
    const h=document.querySelector('#r1 h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}
    $('out').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  });
  async function draw(v,b){
    const bt=f.querySelector('.btn'),bl=bt.textContent;bt.disabled=true;bt.textContent='계산하는 중…';
    try{await show(v,b);$('ask').hidden=true;$('out').hidden=false;pushAds();document.querySelectorAll('.luck .on').forEach(x=>{x.parentNode.scrollLeft=x.offsetLeft-x.parentNode.offsetLeft-60});return true}
    catch(x){console.error(x);$('ask').hidden=false;$('out').hidden=true;bad('계산 파일을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요')}
    finally{bt.disabled=false;bt.textContent=bl}
  }
  document.querySelectorAll('[data-again]').forEach(b=>b.addEventListener('click',()=>{$('out').hidden=true;$('ask').hidden=false;$('ask').scrollIntoView();$('f-date').focus()}));
  if(saved&&!go){const b=birth(saved);if(b&&b.jd<=todayJd())draw(saved,b)}
}
