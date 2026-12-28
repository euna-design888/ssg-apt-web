// 만세력: ssaju (MIT, github.com/golbin/ssaju). 넘기기 전에 두 가지를 바로잡는다 (2026-12-28 검산)
// 1) 음력: ssaju 0.2.0의 음력 표는 1930~2026년 날짜의 3.9%가 한국 음력과 다름 → 한국천문연구원 표로 먼저 양력 변환
// 2) 23:30 이후: ssaju는 일주를 그대로 두고 시주만 그날 새벽 자시로 계산 → 다음 날 자시로 넘김(정자시 기준)
const{calculateSaju:raw}=await import('https://cdn.jsdelivr.net/npm/ssaju@0.2.0/+esm').catch(()=>import('https://esm.sh/ssaju@0.2.0')); // 한 곳이 막히면 다른 곳에서
import{toSolar,jdn,fromJd,todayJd,HM,BREL,clockNote}from'./saju-core.js';
export function calculateSaju(o){
  let s=o.calendar==='lunar'?toSolar(o.year,o.month,o.day,o.leap):{year:o.year,month:o.month,day:o.day},{hour,minute}=o;
  if(!s)throw new Error('없는 음력 날짜');
  if(hour===23&&minute>=30){s=fromJd(jdn(s.year,s.month,s.day)+1);hour=0;minute=1}
  return raw({...o,year:s.year,month:s.month,day:s.day,hour,minute,calendar:'solar',leap:false});
}
export function sajuOf(v,b){
  const[hour,minute]=HM(v.hour);
  return calculateSaju({...b.solar,hour,minute,calendar:'solar',gender:v.g==='f'?'여':'남'});
}

// 가족·커플·아이 페이지의 한 사람 {t:'s'|'l',lp,d:'YYYY-MM-DD',h}. 미래 검사는 23:30 자시 보정 전 생일로 함
const solarOf=m=>{const[y,mo,d]=m.d.split('-').map(Number);return m.t==='l'?toSolar(y,mo,d,!!m.lp):{year:y,month:mo,day:d}};
export const isFuture=m=>{const s=solarOf(m);return jdn(s.year,s.month,s.day)>todayJd()};
export const noteOf=m=>{const s=solarOf(m),c=clockNote(m.h,s);return(onEdge({hour:m.h},{solar:s})?'<br>절기가 바뀌는 날이라 태어난 시각에 따라 사주가 달라질 수 있어요':'')+(c&&'<br>'+c)};

// 고른 시간 구간 안에서 절기가 바뀌면(연주·월주가 두 가지로 나오면) true
export function onEdge(v,b){
  const h=v.hour,at=(hour,minute)=>{const p=raw({...b.solar,hour,minute,calendar:'solar',gender:'남'}).pillarDetails;return[p.year,p.month].map(x=>x.stemIdx*12+x.branchIdx).join()};
  const[a,z]=h<0?[[0,0],[23,59]]:h===0?[[0,0],[1,29]]:h===12?[[23,30],[23,59]]:[[h*2-1,30],[h*2+1,29]];
  return at(...a)!==at(...z);
}

// 일간의 힘: 자리마다 무게를 두고 나를 돕는 글자(같은 오행 + 나를 낳는 오행)의 몫을 0~100으로 (2026-12-28)
// ssaju의 dayStrength는 돕는 글자가 적어도 99점이 나오는 경우가 있어 쓰지 않는다. 계산식은 화면에도 공개
// ponytail: 억부 기준만 봄(조후·격국 미반영). 더 정밀하게 하려면 여기만 고치면 됨
const W={year:[10,10],month:[10,30],day:[0,15],hour:[10,15]};
export function power(p,keys){ // p=pillarDetails, keys=쓸 기둥. 결과 {score,level,cnt,yong}
  const me=p.day.stemIdx>>1,cnt=[0,0,0,0,0];let sum=0,all=0;
  for(const k of keys)[p[k].stemIdx>>1,BREL[p[k].branchIdx]].forEach((e,i)=>{
    cnt[e]++;all+=W[k][i];if(e===me||(e+1)%5===me)sum+=W[k][i]});
  const score=Math.round(sum/all*100),level=score>=50?'strong':score<=35?'weak':'neutral';
  const least=a=>a.reduce((x,y)=>cnt[y]<cnt[x]?y:x);
  const yong=level==='strong'?least([me+1,me+2,me+3].map(x=>x%5)):level==='weak'?least([(me+4)%5,me]):least([0,1,2,3,4]);
  return{score,level,cnt,yong};
}
