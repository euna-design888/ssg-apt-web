// 화면별 결과 그리기. <body data-page="…"> 값으로 고른다. 틀은 _build/build.mjs 가 만든다
import*as C from'./saju-core.js';
import*as T from'./saju-text.js';
import{char}from'./chars.js';
const{$,esc,ST,STK,BR,BRK,ELN,ELH,BREL,TG,mod}=C;
const page=document.body.dataset.page;
const card=(h,b,k='')=>`<section class="card ${k}"><h2>${h}</h2>${b}</section>`;
const p=t=>`<p>${t}</p>`;
const el=(e,t)=>`<b class="g e${e}">${t}</b>`;
const grp=g=>g>>1; // 십성 번호 → 비겁 식상 재 관 인
const DOW='일월화수목금토';
const flowN=['','쉬어 가기','천천히','보통','좋은 편','아주 좋은 편'];
const clamp=n=>Math.max(1,Math.min(5,n));
const relAdd=r=>r==='yuk'||r==='sam'?1:r==='chung'||r==='hyung'?-1:0;
const dots=(n,k)=>`<span class="dots" role="img" aria-label="${k||'흐름'} 5칸 중 ${n}칸${k?'':', '+flowN[n]}">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</span>`;
const pillars4=(P,keys)=>`<div class="p4">${['hour','day','month','year'].map(k=>{
  const n={hour:'시',day:'일',month:'월',year:'연'}[k];
  if(!keys.includes(k))return`<div><small>${n}</small><b class="g q">?</b><b class="g q">?</b><small>모름</small></div>`;
  const x=P[k];return`<div class="${k==='day'?'me':''}"><small>${n}</small>${el(x.stemIdx>>1,ST[x.stemIdx])}${el(BREL[x.branchIdx],BR[x.branchIdx])}<small>${STK[x.stemIdx]}${BRK[x.branchIdx]}</small></div>`}).join('')}</div>`;
const elBars=c=>{const m=Math.max(...c);return`<ul class="elb">${c.map((n,i)=>`<li><span>${ELH[i]} ${ELN[i]}</span><i class="b${i}" style="width:${n/m*100}%"></i><b>${n}</b></li>`).join('')}</ul>`};
const fold=(h,d,a,note='')=>card(h,p(d)+a.map(([s,t,on])=>`<details${on?' open':''}><summary>${s}</summary>${p(t)}</details>`).join('')+(note?`<p class="note">${note}</p>`:''),'faq');
const LV={strong:'강한 편(신강)',neutral:'고른 편(중화)',weak:'여린 편(신약)'};

async function full(v,b){
  const E=await import('./saju-engine.js'),r=E.sajuOf(v,b),keys=['year','month','day'].concat(v.hour<0?[]:['hour']);
  b.edge=E.onEdge(v,b);b.clock=C.clockNote(v.hour,b.solar);
  return{r,P:r.pillarDetails,keys,pw:E.power(r.pillarDetails,keys)};
}
const headline=(v,b,t,k)=>`<header class="rh"><p class="kick">${k}</p><h1>${t}</h1><p class="who">${C.birthText(v,b)}</p>${b.edge?'<p class="note">절기가 바뀌는 날에 태어났어요. 정확한 시각에 따라 태어난 달(입춘이면 해)의 글자가 달라질 수 있어요.</p>':''}${b.clock?`<p class="note">${b.clock}</p>`:''}</header>`;

// 달 카드 12개. rows=[{label,sub,n,text}]
const months=(rows,graph)=>(graph?`<div class="bars" aria-hidden="true">${rows.map((x,i)=>`<div><i class="n${x.n}" style="height:${x.n*20}%"></i><small>${i+1}</small></div>`).join('')}</div>`:'')
  +`<ol class="mon">${rows.map(x=>`<li><div class="mh"><b>${x.label}</b><small>${x.sub}</small>${dots(x.n)}</div><p>${x.text}</p></li>`).join('')}</ol>`;
const mrel=(()=>{let i=0;return r=>r==='none'?T.M_REL.none[i++%T.M_REL.none.length]:T.M_REL[r]});

// 궁합 순위판(rank.fundmoney8.com)으로 가는 칸. 이름과 점수는 예시, 생일은 넘기지 않음. chars.js = WEB_사주순위판 것 복사본
const rankCard=ds=>{const me=ds>>1,pic=e=>`<img src="${char(e)}" alt="">`;
  return`<section class="rk"><div class="rkh">${pic(me)}<h2>${T.L_DM[ds].n} 같은 나, 누구랑 제일 잘 맞을까요?</h2></div><p>친구나 가족에게 링크를 보내면, 나와 잘 맞는 순서대로 순위가 나와요.</p>`+
    `<div class="rkb"><small>예시 화면</small><ol>${[['지은',1,82],['엄마',2,67],['민수',3,41]].map(([n,k,s],i)=>`<li><b>${i+1}</b>${pic((me+k)%5)}<span>${n}</span><strong>${s}점</strong></li>`).join('')}</ol></div>`+
    `<a class="btn" href="https://rank.fundmoney8.com/" data-rank>내 궁합 순위판 만들기</a><p class="note">무료 · 가입 없음 · 생일은 순위판에서 한 번 더 넣어요</p></section>`};

const show={
async year(v,b){
  const{P,keys,pw}=await full(v,b),ds=P.day.stemIdx,db=P.day.branchIdx,y=T.Y27[ds],g=grp(C.tenGod(ds,3));
  const terms=C.termsOf(2027),rel=mrel(),seen={};
  const rows=Array.from({length:12},(_,i)=>{
    const z=37+i,s=z%10,br=z%12,tg=C.tenGod(ds,s),R=C.brRel(db,br),t=terms[i*2],k=seen[tg]=(seen[tg]??-1)+1;
    return{label:`${i+1}월`,sub:`${C.gz(z)}월 · ${t.month}/${t.day}부터`,n:clamp(3+(s>>1===pw.yong?1:0)+relAdd(R)),text:T.M_TG[tg][k%2]+' '+rel(R)}});
  $('r1').innerHTML=headline(v,b,y.t,'2027 정미년 신년운세')+
    card('2027년 총평',pillars4(P,keys)+p(y.s)+p(pw.level==='neutral'?T.Y_BAL:T.Y_STR[g][pw.level==='strong'?0:1])+p(T.Y_YONG[pw.yong===1||pw.yong===2?0:1]))+
    `<div class="g2">${card('재물운',p(y.m))}${card('일·직장운',p(y.w))}${card('애정·가족운',p(y.l))}${card('생활 리듬',p(y.h))}</div>`+
    rankCard(ds)+
    card('집과 배우자 자리',p(T.Y_REL[C.brRel(db,7)]));
  $('r2').innerHTML=card('열두 달 흐름',months(rows,1)+'<p class="note">달은 절기에 바뀌어요. 막대는 도움이 되는 기운과 글자 관계만으로 센 재미용 표시예요.</p>');
  const pick=f=>rows.filter(f).map(x=>x.label).join(', ')||'따로 없음';
  $('r3').innerHTML=card('달력에 적어 둘 달',`<dl class="kv"><dt>힘을 실어 볼 달</dt><dd>${pick(x=>x.n>3)}</dd><dt>천천히 갈 달</dt><dd>${pick(x=>x.n<3)}</dd></dl>`)+
    card(`${C.ANIMAL[P.year.branchIdx]}띠로 보는 2027년`,p(T.Z27[P.year.branchIdx]))+
    card('올해 이것만은',`<ol class="tips">${y.tip.map(t=>`<li>${t}</li>`).join('')}</ol>`);
},
tojeong(v,b){
  const t=C.tojeong(b.lunar,2027),s=T.TJ_S[t.sang-1],bb=C.mod(b.lunar.year-4,12),rel=mrel();
  const rows=Array.from({length:12},(_,i)=>{const L=C.lunarMonth(2027,i+1),d=C.fromJd(L.jd),e=C.fromJd(L.jd+L.n-1),R=C.brRel(bb,(i+2)%12);
    return{label:`음력 ${i+1}월`,sub:`${d.month}/${d.day}~${e.month}/${e.day}`,n:clamp(3+relAdd(R)),text:rel(R)}});
  $('r1').innerHTML=headline(v,b,s.t,'2027 정미년 토정비결')+
    `<section class="card gua"><div class="gn"><b>${t.sang}</b><b>${t.jung}</b><b>${t.ha}</b></div><p>상괘 ${s.n}(${s.h}) · 중괘 ${t.jung} · 하괘 ${t.ha}</p></section>`+
    card('한 해 총평',p(s.s)+p(T.TJ_J[t.jung-1])+p(T.TJ_H[t.ha-1]))+
    `<div class="g3">${card('재물',p(s.m))}${card('일',p(s.w))}${card('가족·사랑',p(s.l))}</div>`;
  $('r2').innerHTML=card('음력 달별 흐름',months(rows)+'<p class="note">달별 글은 태어난 띠와 그 달의 글자 관계로 봤어요.</p>');
  $('r3').innerHTML=fold('작년, 올해, 내년의 괘','한 해만 보지 말고 이어서 보면 흐름이 보여요.',[2026,2027,2028].filter(y=>y>=b.lunar.year).map(y=>{const q=y===2027?t:C.tojeong(b.lunar,y),g=T.TJ_S[q.sang-1];return[`${y}년 · ${g.t}`,g.s+' '+T.TJ_J[q.jung-1],y!==2027]}))+
    card('괘는 이렇게 나왔어요',`<ul class="calc"><li><b>상괘 ${t.sang}</b> 세는나이 ${t.age}세 + ${C.gz(t.Y)}년의 수를 8로 나눈 나머지</li><li><b>중괘 ${t.jung}</b> 음력 ${b.lunar.month}월의 날수 ${t.n} + ${C.gz(t.M)}월의 수를 6으로 나눈 나머지</li><li><b>하괘 ${t.ha}</b> 음력 생일 ${t.day}일 + ${C.gz(t.D)}일의 수를 3으로 나눈 나머지</li></ul>${t.clamped?'<p class="note">2027년 그 달에는 내 생일 날짜가 없어 그 달 마지막 날로 봤어요.</p>':''}`);
},
today(v,b){
  const ds=b.dg%10,db=b.dg%12,HH=['23:30~01:29','01:30~03:29','03:30~05:29','05:30~07:29','07:30~09:29','09:30~11:29','11:30~13:29','13:30~15:29','15:30~17:29','17:30~19:29','19:30~21:29','21:30~23:29'];
  const CO=['초록·청록','빨강·주황','노랑·베이지','흰색·은색','검정·남색'],NU=['3, 8','2, 7','5, 10','4, 9','1, 6'];
  const draw=o=>{
    const jd=C.todayJd()+o,d=C.fromJd(jd),z=C.dayGz(jd),x=T.D_TG[C.tenGod(ds,z%10)],R=C.brRel(db,z%12),e=(z%10)>>1;
    const good=[],slow=[];for(let h=0;h<12;h++){const q=C.brRel(db,h);(q==='yuk'||q==='sam')&&good.push(h);q==='chung'&&slow.push(h)}
    $('r1').innerHTML=headline(v,b,x.k,`${d.month}월 ${d.day}일 ${DOW[d.dow]}요일 · ${C.gz(z)}일`)+
      `<div class="tabs3" role="group" aria-label="날짜 고르기">${[['어제',-1],['오늘',0],['내일',1]].map(([n,i])=>`<button type="button" data-o="${i}" aria-pressed="${i===o}">${n}</button>`).join('')}</div>`+
      card('하루 총평',`<p class="fl">하루 흐름 ${dots(clamp(3+relAdd(R)))} <b>${flowN[clamp(3+relAdd(R))]}</b></p>`+p(x.s)+p(T.D_REL[R]))+
      `<div class="g3">${card('돈',p(x.m))}${card('일',p(x.w))}${card('사람',p(x.l))}</div>`;
    $('r2').innerHTML=card('시간과 색',`<dl class="kv"><dt>잘 맞는 시간</dt><dd>${good.map(h=>`${BRK[h]}시 ${HH[h]}`).join('<br>')}</dd><dt>쉬어 가는 시간</dt><dd>${slow.map(h=>`${BRK[h]}시 ${HH[h]}`).join('<br>')}</dd><dt>이날의 색</dt><dd>${CO[e]}</dd><dt>이날의 숫자</dt><dd>${NU[e]}</dd></dl><p class="note">시간은 내 일지와 짝이 되는 글자, 색과 숫자는 이날 들어온 ${ELN[e]} 기운의 전통 짝이에요.</p>`);
    $('r1').querySelectorAll('[data-o]').forEach(q=>q.onclick=()=>{draw(+q.dataset.o);$('r1').querySelector('[aria-pressed=true]').focus()});
  };draw(0);
  $('r3').innerHTML=fold('앞으로 7일 미리 보기','날짜를 누르면 그날의 풀이가 펼쳐져요.',Array.from({length:7},(_,i)=>{const jd=C.todayJd()+i+1,d=C.fromJd(jd),z=C.dayGz(jd),x=T.D_TG[C.tenGod(ds,z%10)],R=C.brRel(db,z%12);
    return[`${d.month}월 ${d.day}일 (${DOW[d.dow]}) · ${flowN[clamp(3+relAdd(R))]}<br>${x.k}`,x.s+' '+T.D_REL[R],!i]}));
},
async saju(v,b){
  const{r,P,keys,pw}=await full(v,b),ds=P.day.stemIdx,d=T.L_DM[ds],y0=b.solar.year;
  const at=a=>r.daeun.list.find(x=>a>=x.startAge&&a<=x.endAge)||r.daeun.list[0];
  const st=[['초년',20],['중년',45],['말년',68]].map(([n,a],i)=>{const x=at(a);return`<li><b>${n}</b><small>${x.startAge}~${x.endAge}세 ${C.STK[x.stemIdx]}${C.BRK[x.branchIdx]} 대운 기준</small><p>${T.L_STAGE[grp(C.tenGod(ds,x.stemIdx))][i]}</p></li>`}).join('');
  const many=pw.cnt.map((n,i)=>n>=3?T.L_MANY[i]:'').filter(Boolean),none=pw.cnt.map((n,i)=>n?'':T.L_NONE[i]).filter(Boolean);
  $('r1').innerHTML=headline(v,b,`${d.n}${(d.n.charCodeAt(d.n.length-1)-44032)%28?'을':'를'} 닮은 사람`,'평생사주')+
    card('타고난 성향',pillars4(P,keys)+p(d.s))+
    card('기운의 세기',`<div class="meter" role="img" aria-label="나를 돕는 기운 ${pw.score}점"><i style="width:${pw.score}%"></i></div><p class="fl"><b>${pw.score}점</b> ${LV[pw.level]}</p>`+p(T.L_STR[pw.level])+`<p class="note">자리마다 무게를 두고 나를 돕는 글자의 몫을 센 점수예요. 태어난 달의 글자가 가장 무거워요.</p>`)+
    card('다섯 기운의 균형',elBars(pw.cnt)+many.map(p).join('')+none.map(p).join(''));
  $('r2').innerHTML=card('초년·중년·말년',`<ol class="stage">${st}</ol>`)+
    `<div class="g2">${card('재물',p(d.m))}${card('직업',p(d.w))}${card('애정',p(d.l))}${card('생활 습관',p(T.L_HABIT[pw.yong])+`<p class="note">내 사주에 도움이 되는 ${ELN[pw.yong]} 기운에 맞춘 제안이에요.</p>`)}</div>`;
  const cur=r.daeun.current;
  $('r3').innerHTML=fold('10년마다 바뀌는 인생 흐름',cur?`지금은 ${cur.startAge}~${cur.endAge}세 대운을 지나고 있어요. 지난 10년과 다음 10년도 눌러 보세요.`:'나이를 누르면 그 10년의 풀이가 펼쳐져요.',
    r.daeun.list.map((x,i)=>{const g=C.tenGod(ds,x.stemIdx),on=cur?x.startAge===cur.startAge:!i;return[`${x.startAge}~${x.endAge}세${cur&&on?' · 지금':''}<br>${T.TG_EASY[g]}`,T.L_DAE[g],on]}),'대운의 윗글자가 내 일간과 어떤 사이인지로 봤어요.');
},
async manse(v,b){
  const{r,P,keys,pw}=await full(v,b),ds=P.day.stemIdx,db=P.day.branchIdx,cols=['hour','day','month','year'],N={hour:'시주',day:'일주',month:'월주',year:'연주'};
  const row=(n,f)=>`<tr><th scope="row">${n}</th>${cols.map(k=>`<td class="${k==='day'?'me':''}">${keys.includes(k)?f(P[k],k):'<span class="mut">모름</span>'}</td>`).join('')}</tr>`;
  const sip=n=>TG[n];
  const pairs=[];for(let i=0;i<keys.length;i++)for(let j=i+1;j<keys.length;j++){
    const a=P[keys[i]],c=P[keys[j]],df=Math.abs(a.stemIdx-c.stemIdx),lb=`${N[keys[i]]}·${N[keys[j]]}`;
    if(df===5)pairs.push([`천간합`,ST[a.stemIdx]+ST[c.stemIdx],lb]);if(df===6)pairs.push([`천간충`,ST[a.stemIdx]+ST[c.stemIdx],lb]);
    const R=C.brRel(a.branchIdx,c.branchIdx);if(R!=='none')pairs.push([R==='same'?'같은 글자':R==='sam'?'삼합의 짝':'지지 '+C.REL_N[R],BR[a.branchIdx]+BR[c.branchIdx],lb])}
  const age=r.currentAge,cur=r.daeun.current;
  $('r1').innerHTML=headline(v,b,`${STK[ds]}${BRK[db]}일주, ${ELN[ds>>1]} 기운의 ${T.L_DM[ds].n}`,'만세력')+
    card('사주 원국',`<div class="tw"><table class="mt"><thead><tr><th scope="col"><span class="vh">항목</span></th>${cols.map(k=>`<th scope="col">${N[k]}</th>`).join('')}</tr></thead><tbody>`+
      row('천간',x=>el(x.stemIdx>>1,ST[x.stemIdx])+`<small>${STK[x.stemIdx]}</small>`)+row('십성',(x,k)=>k==='day'?'나':sip(C.tenGod(ds,x.stemIdx)))+
      row('지지',x=>el(BREL[x.branchIdx],BR[x.branchIdx])+`<small>${BRK[x.branchIdx]}</small>`)+row('십성',x=>sip(C.tenGodB(ds,x.branchIdx)))+
      row('지장간',x=>['여기','중기','정기'].map(k=>x.hiddenStems[k]).filter(Boolean).join(' '))+row('12운성',(x,k)=>r.stages12.bong[k])+
      row('12신살',(x,k)=>r.sals[k].twelveSal)+row('그 밖',(x,k)=>C.salsOf(ds,db,x.branchIdx).join('<br>')||'·')+`</tbody></table></div>`)+
    card('오행과 세기',elBars(pw.cnt)+`<dl class="kv"><dt>일간의 세기</dt><dd>${pw.score}점 · ${LV[pw.level]}</dd><dt>도움이 되는 기운</dt><dd>${ELH[pw.yong]} ${ELN[pw.yong]} (억부 기준)</dd><dt>공망</dt><dd>${r.gongmang.branches.map((x,i)=>x+' '+r.gongmang.branchesKo[i]).join(', ')}</dd></dl>`)+
    card('글자끼리의 관계',pairs.length?`<ul class="rel">${pairs.map(x=>`<li><b>${x[0]}</b> ${x[1]} <small>${x[2]}</small></li>`).join('')}</ul>`:p('서로 크게 끌거나 부딪치는 글자가 없는 조용한 사주예요.'));
  const cell=(t,s,br,k,on)=>`<li class="${on?'on':''}"><small>${t}</small>${el(s>>1,ST[s])}${el(BREL[br],BR[br])}<small>${sip(C.tenGod(ds,s))}</small><small>${sip(C.tenGodB(ds,br))}</small>${k?`<small>${k}</small>`:''}</li>`;
  const Y=C.fromJd(C.todayJd()).year;
  $('r2').innerHTML=card('10년마다 바뀌는 대운',`<p>${r.daeun.startAge}세부터 10년마다 바뀌고 ${r.daeun.basis.direction==='forward'?'앞으로':'거꾸로'} 흘러요.${cur?` 지금은 ${cur.startAge}~${cur.endAge}세 대운이에요.`:''}</p><ul class="luck" tabindex="0" aria-label="대운 표, 옆으로 밀어 보기">${r.daeun.list.map(x=>cell(x.startAge+'세',x.stemIdx,x.branchIdx,x.stage12,cur&&x.startAge===cur.startAge)).join('')}</ul>`)+
    card('해마다 바뀌는 세운',`<ul class="luck" tabindex="0" aria-label="세운 표, 옆으로 밀어 보기">${Array.from({length:10},(_,i)=>{const y=Y-1+i,z=C.yearGz(y);return cell(y+'년',z%10,z%12,'',y===Y)}).join('')}</ul>`)+
    card('2027년 월운',`<ul class="luck" tabindex="0" aria-label="월운 표, 옆으로 밀어 보기">${Array.from({length:12},(_,i)=>cell(i+1+'월',(37+i)%10,(37+i)%12,'')).join('')}</ul>`);
  $('r3').innerHTML=fold('내 사주, 자리별로 읽기','표가 어렵다면 여기만 보셔도 돼요.',['year','month','day','hour'].filter(k=>keys.includes(k)).map(k=>{const x=P[k],a=C.tenGod(ds,x.stemIdx),c=C.tenGodB(ds,x.branchIdx);
    return[`${N[k]} ${STK[x.stemIdx]}${BRK[x.branchIdx]}`,T.PILLAR[k]+(k==='day'?` 내 일간은 ${T.L_DM[ds].n}, 아래에는 「${T.TG_EASY[c]}」(${TG[c]})이 있어요.`:` 위에는 「${T.TG_EASY[a]}」(${TG[a]}), 아래에는 「${T.TG_EASY[c]}」(${TG[c]})이 있어요.`),1]}));
}};

// ===== 입력 없이 보는 화면 =====
const opt=n=>`<option value="-1">${n}</option>`+C.ANIMAL.map((a,i)=>`<option value="${i}">${a}띠</option>`).join('');
const zDay=(z,jd)=>{const g=C.dayGz(jd),R=C.brRel(z,g%12),a=T.Z_DAY[R];return{R,t:a[(z+jd)%a.length]}};
const other={
index(){C.bindForm(()=>{},{go:'year.html'});const jd=C.todayJd(),d=C.fromJd(jd);
  $('dnum').textContent=d.day;$('dnum').classList.add(d.dow?d.dow===6?'sat':'wk':'sun');
  $('zdate').textContent=`${d.month}월 ${d.day}일 ${DOW[d.dow]}요일, ${C.gz(C.dayGz(jd))}일. 띠를 누르면 태어난 해별로 나와요.`;
  document.querySelectorAll('[data-z]').forEach(e=>{e.textContent=zDay(+e.dataset.z,jd).t.split(/(?<=\.) ?/)[0]})},
zodiac(){
  const jd=C.todayJd(),d=C.fromJd(jd),g=C.dayGz(jd);$('zdate').textContent=`${d.month}월 ${d.day}일 ${DOW[d.dow]}요일, ${C.gz(g)}일`;
  document.querySelectorAll('[data-z]').forEach(e=>{const z=+e.dataset.z,x=zDay(z,jd),ys=[];for(let y=1936+z;y<=2020;y+=12)ys.push(y);
    e.innerHTML=`<p class="fl">${dots(clamp(3+relAdd(x.R)))} <b>${flowN[clamp(3+relAdd(x.R))]}</b></p><p>${x.t}</p><ul class="yr">${ys.slice(-7).map(y=>`<li><b>${y}년생</b> ${T.Z_YEAR[C.tenGod(C.yearGz(y)%10,g%10)]}</li>`).join('')}</ul>`});
  const set=m=>{document.body.dataset.tab=m;document.querySelectorAll('[data-tab-btn]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tabBtn===m))};
  document.querySelectorAll('[data-tab-btn]').forEach(b=>b.onclick=()=>set(b.dataset.tabBtn));set('day');
  if(location.hash){try{document.querySelector(location.hash)?.scrollIntoView()}catch(_){}}
  C.pushAds()},
gunghap(){
  const a=$('g1'),b=$('g2');a.innerHTML=opt('내 띠 고르기');b.innerHTML=opt('상대 띠 고르기');
  // 광고 칸은 r1·r2·r3 사이에 고정. 이 안에 넣으면 띠를 바꿀 때마다 광고가 지워짐
  const draw=()=>{const x=+a.value,y=+b.value,done=x>=0&&y>=0;
    $('zpt').textContent=x<0?'내 띠를 눌러 주세요':'이제 상대 띠를 눌러 주세요';$('zp').hidden=done;
    document.querySelectorAll('[data-p]').forEach(e=>e.setAttribute('aria-pressed',+e.dataset.p===x||+e.dataset.p===y));
    $('out').hidden=!done;if(!done)return;
    const g=T.ZG[C.brRel(x,y)],A=C.ANIMAL[x],B=C.ANIMAL[y],me=i=>`<div>${C.zimg(i)}<div><h3>${C.ANIMAL[i]}띠</h3><p>${T.ZG_ME[i]}.</p></div></div>`;
    $('r1').innerHTML=`<header class="duel" data-n="${g.n}"><div class="pair"><figure>${C.zimg(x,'flip')}<figcaption>${A}띠</figcaption></figure><p class="mid"><b>${g.k}</b>${dots(g.n,'궁합')}<span>5칸 중 ${g.n}칸</span></p><figure>${C.zimg(y)}<figcaption>${B}띠</figcaption></figure></div><h1>${g.t}</h1><p>${g.s}</p></header>`+
      `<div class="zme">${me(x)}${x===y?'':me(y)}</div>`;
    $('r2').innerHTML=`<div class="g3">${card('연애',p(g.l))}${card('가족',p(g.h))}${card('일과 모임',p(g.w))}</div>`+card('더 잘 지내려면',p(g.a));
    $('r3').innerHTML=card(`${A}띠와 다른 띠 궁합`,`<ul class="zg12">${C.ANIMAL.map((n,i)=>({n,i,g:T.ZG[C.brRel(x,i)]})).sort((p,q)=>q.g.n-p.g.n).map(q=>`<li><button type="button" data-g2="${q.i}" aria-pressed="${q.i===y}">${C.zimg(q.i)}<b>${q.n}띠</b>${dots(q.g.n,'궁합')}<span>${q.g.k}</span></button></li>`).join('')}</ul><p class="note">띠를 누르면 그 궁합으로 바뀌어요.</p>`);
    C.pushAds()};
  a.onchange=b.onchange=draw;
  $('zp').onclick=e=>{const q=e.target.closest('[data-p]');if(!q)return;(+a.value<0?a:b).value=q.dataset.p;draw();if(!$('out').hidden)$('r1').scrollIntoView()};
  $('r3').onclick=e=>{const q=e.target.closest('[data-g2]');if(q){b.value=q.dataset.g2;draw();$('r1').scrollIntoView()}};draw()},
calendar(){
  const t=C.fromJd(C.todayJd());let y=Math.min(2028,Math.max(2026,t.year)),m=t.month,use='move';
  $('z1').innerHTML=opt('내 띠');$('z2').innerHTML=opt('상대 띠');
  const draw=()=>{
    const f=C.jdn(y,m,1),n=C.fromJd(C.jdn(m===12?y+1:y,m===12?1:m+1,1)-1).day,zs=[+$('z1').value,+$('z2').value].filter(z=>z>=0),pick=[];
    $('cy').textContent=`${y}년 ${m}월`;$('prev').disabled=y===2026&&m===1;$('next').disabled=y===2028&&m===12;$('z2').hidden=use!=='wed';
    if(use!=='wed')zs.splice(+$('z1').value>=0?1:0);
    let h='<tr>'+'<td></td>'.repeat(C.fromJd(f).dow);
    for(let d=1;d<=n;d++){const j=f+d-1,w=C.fromJd(j).dow,l=C.toLunar(j),g=C.dayGz(j),tm=C.termOn(y,m,d),fr=C.isFree(l),
      R=zs.map(z=>C.brRel(z,g%12)),ok=!R.includes('chung')&&(fr||(use==='open'&&R.some(r=>r==='yuk'||r==='sam')));
      if(ok)pick.push({d,w,l,g,fr});
      h+=`<td class="${ok?'ok ':''}${w===0?'sun':w===6?'sat':''}${j===C.todayJd()?' now':''}"><b>${d}</b><small>${l.month}.${l.day}</small><small class="gz">${C.gz(g)}</small>${tm?`<em>${tm}</em>`:''}${fr?'<em class="f">손없음</em>':''}</td>`;
      if(w===6&&d<n)h+='</tr><tr>'}
    $('grid').innerHTML=h+'</tr>';
    $('pickh').textContent=`${m}월에 ${{move:'이사하기',wed:'결혼하기',open:'개업하기'}[use]} 좋은 날 ${pick.length}일`;
    $('pick').innerHTML=pick.map(x=>`<li class="${x.w%6?'':'we'}"><b>${m}월 ${x.d}일 (${DOW[x.w]})</b><small>음력 ${x.l.month}월 ${x.l.day}일 · ${C.gz(x.g)}일${x.fr?' · 손 없는 날':' · 내 띠와 합'}</small></li>`).join('')||'<li>이 달에는 조건에 맞는 날이 없어요. 다음 달을 눌러 보세요.</li>';
  };
  const go=k=>{m+=k;if(m<1){m=12;y--}if(m>12){m=1;y++}draw()};
  $('prev').onclick=()=>go(-1);$('next').onclick=()=>go(1);$('z1').onchange=$('z2').onchange=draw;
  document.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{use=b.dataset.use;document.querySelectorAll('[data-use]').forEach(q=>q.setAttribute('aria-pressed',q===b));draw()});
  draw();C.pushAds()},
dream(){
  let c='';const q=$('dq'),li=[...document.querySelectorAll('#dl>li[data-c]')];
  const f=()=>{const k=q.value.replace(/\s|꿈/g,'');let n=0;li.forEach(x=>{const on=(!c||x.dataset.c===c)&&(!k||x.textContent.replace(/\s/g,'').includes(k));x.hidden=!on;n+=on});document.querySelectorAll('.adli').forEach(x=>x.hidden=!!(c||k));$('dn').textContent=n?`${n}개의 꿈`:'찾는 꿈이 없어요. 짧은 낱말로 다시 찾아보세요. 예: 물, 뱀, 돈'};
  q.oninput=f;document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{q.value=b.dataset.w;document.querySelector('button[data-c=""]').click()});document.querySelectorAll('[data-c]').forEach(b=>b.tagName==='BUTTON'&&(b.onclick=()=>{c=b.dataset.c;document.querySelectorAll('button[data-c]').forEach(x=>x.setAttribute('aria-pressed',x===b));f()}));f();C.pushAds()}
};
// 결과 끝: 내 값으로 다음 화면을 궁금하게
const hook=b=>{const el=$('hook'),ds=b.dg%10;
  const h={
    year:()=>{const q=C.tojeong(b.lunar,2027);return[`같은 2027년, 토정비결로는 ${q.sang}·${q.jung}·${q.ha} 괘가 나왔어요`,'숫자 세 개가 말하는 한 해는 무엇일까요?','내 괘 풀이 보기']},
    tojeong:()=>{const n=clamp(3+relAdd(C.brRel(b.dg%12,C.dayGz(C.todayJd())%12)));return['올 한 해는 봤어요. 그럼 오늘은?',`오늘 내 흐름은 5칸 중 ${n}칸이에요. 조심할 시간도 따로 있어요.`,'오늘 운세 보기']},
    today:()=>['오늘을 움직인 건 타고난 글자예요','나는 어떤 자연을 닮은 사람일까요?','내 타고난 성향 보기'],
    saju:()=>[`내 일주는 ${STK[ds]}${BRK[b.dg%12]}일주예요`,'내 사주표에는 어떤 신살과 12운성이 있을까요?','내 사주표 열어 보기'],
    manse:()=>['이 글자들이 2027 정미년을 만나면?','힘을 실을 달과 천천히 갈 달이 나뉘어요.','내 2027년 달 확인하기']}[page];
  if(!h)return;const[t,d,c]=h();
  el.innerHTML=`<section class="hook"><h2>${t}</h2><p>${d}</p><a class="btn" href="${el.dataset.to}">${c}</a></section>`;
};
if(show[page])C.bindForm(async(v,b)=>{await show[page](v,b);hook(b)});else other[page]?.();
document.querySelectorAll('[data-aff]').forEach(a=>a.addEventListener('click',()=>C.track('aff_click',{page:location.pathname})));
document.addEventListener('click',e=>{if(e.target.closest?.('[data-rank]'))C.track('rank_click',{page:location.pathname})});
document.querySelectorAll('[data-share]').forEach(b=>b.addEventListener('click',async()=>{
  const h=document.querySelector('#r1 h1')?.textContent,d={title:document.title,text:h?`${document.querySelector('#r1 .kick').textContent}: ${h}`:document.title,url:location.origin+location.pathname};
  C.track('share',{page:location.pathname});
  try{if(navigator.share)await navigator.share(d);else{await navigator.clipboard.writeText(d.text+'\n'+d.url);b.textContent='복사했어요'}}catch(x){if(x.name!=='AbortError')prompt('아래 글을 길게 눌러 복사하세요',d.text+' '+d.url)}
}));
