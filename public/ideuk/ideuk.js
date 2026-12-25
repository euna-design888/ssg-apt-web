// 이득 계산 페이지 공용 화면 — 블록별 VIEW = 입력칸(3개 이하) + 결과 + A vs B 슬라이더. 계산은 calc.js(시험 통과 블록)만 부른다.
(function () {
  const C = window.IDEUK, M = C.M;
  const won = (v) => {
    v = Math.round(v);
    if (Math.abs(v) >= 1e8) { const e = Math.floor(v / 1e8), m = Math.round((v % 1e8) / M); return `${e}억${m ? ' ' + m.toLocaleString() + '만' : ''} 원`; }
    if (Math.abs(v) >= M) return `${Math.round(v / M).toLocaleString()}만 원`;
    return `${v.toLocaleString()}원`;
  };
  const addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const md = (s) => { const [, m, d] = s.split('-'); return `${+m}/${+d}`; };

  // in: [키, 라벨, 단위, 기본값, 종류] · slider: [라벨, 최소, 최대, 간격, 기본, 표시함수]
  const won1 = (v) => `${Math.round(v).toLocaleString()}원`; // 원 단위까지
  const VIEWS = {
    salary: {
      in: [['annual', '연봉', '만 원', 4000], ['meal', '비과세 식대(월)', '만 원', 20], ['family', '공제 가족 수(본인 포함)', '명', 1]],
      slider: ['비교할 연봉', 2000, 20000, 100, 10000, (v) => `${v.toLocaleString()}만 원`],
      run(x, s) {
        const f = (a) => C.salary({ annual: a * M, mealFree: x.meal * M, family: x.family });
        const A = f(x.annual), B = f(s);
        return {
          big: won(A.net), bigLabel: '매달 통장에 찍히는 돈(약)',
          rows: [['4대보험', won(A.insurance)], ['소득세+지방소득세', won(A.tax + A.local)], ['1년 실수령', won(A.net * 12)]],
          a: [`연봉 ${x.annual.toLocaleString()}만`, A.net], b: [`연봉 ${s.toLocaleString()}만`, B.net],
          note: `연봉은 ${(s / x.annual).toFixed(1)}배, 실수령은 ${(B.net / A.net).toFixed(1)}배`,
        };
      },
    },
    gift: {
      in: [['amount', '받을 돈', '만 원', 15000], ['prior', '10년 안에 이미 받은 돈', '만 원', 0]],
      slider: ['혼인신고일 기준 받는 시점', -48, 48, 1, -12, (v) => v === 0 ? '혼인신고 달' : v < 0 ? `신고 ${-v}개월 전` : `신고 ${v}개월 뒤`],
      run(x, s) {
        const A = C.giftTax({ amount: x.amount * M, priorGift: x.prior * M });
        const B = C.giftTax({ amount: x.amount * M, priorGift: x.prior * M, monthsFromReport: s });
        return {
          big: won(B.tax), bigLabel: '이 시점에 받으면 증여세(신고세액공제 3% 반영)',
          rows: [['기본공제', won(B.basic)], ['혼인공제', B.marriage ? won(B.marriage) : '0원 (전후 2년 밖)'], ['과세표준', won(B.taxBase)]],
          a: ['혼인공제 없이', A.tax], b: [VIEWS.gift.slider[5](s), B.tax],
          note: B.marriage ? '혼인신고일 전후 2년 안 → 혼인공제 1억 적용' : '전후 2년 밖 → 기본공제만',
        };
      },
    },
    dependent: {
      in: [['pension', '부모님 연금(월, 세전)', '만 원', 160], ['other', '다른 소득(연)', '만 원', 0]],
      slider: ['연금이 이만큼이면?', 100, 250, 1, 170, (v) => `월 ${v}만 원`],
      run(x, s) {
        const A = C.dependent({ monthlyPension: x.pension * M, otherAnnual: x.other * M });
        const B = C.dependent({ monthlyPension: s * M, otherAnnual: x.other * M });
        return {
          big: A.ok ? '소득 요건 안' : '소득 요건 넘음', bigLabel: `1년 소득 ${won(A.annual)} (선 2,000만 원)`, bad: !A.ok,
          rows: [['선까지 남은 돈(연)', A.ok ? won(A.gap) : '넘음 ' + won(-A.gap)], ['월로 치면 선', '약 166만 7천 원'], ['재산 요건', '따로 확인']],
          a: [`월 ${x.pension}만`, A.annual], b: [`월 ${s}만`, B.annual], line: 2000 * M,
          note: B.ok ? '이 금액이면 소득 요건 안' : '이 금액이면 선을 넘어요 → 지역가입자 보험료',
        };
      },
    },
    rental: {
      in: [['rent', '월세(월)', '만 원', 1000], ['cost', '1년 경비(이자·관리·수리, 가정)', '만 원', 4000]],
      slider: ['경비 가정을 바꾸면?', 0, 10000, 100, 2000, (v) => `연 ${v.toLocaleString()}만 원`],
      run(x, s) {
        const A = C.rental({ monthlyRent: x.rent * M, annualCost: x.cost * M });
        const B = C.rental({ monthlyRent: x.rent * M, annualCost: s * M });
        return {
          big: won(A.netMonth), bigLabel: '한 달에 남는 돈(약, 건보료·재산세 전)',
          rows: [['1년 월세', won(A.income)], ['소득세', `${won(A.tax)} (${A.rate * 100}% 구간)`], ['지방소득세', won(A.local)]],
          a: [`경비 ${x.cost.toLocaleString()}만`, A.netMonth], b: [`경비 ${s.toLocaleString()}만`, B.netMonth],
          note: `월세 ${x.rent.toLocaleString()}만 원 중 실제 남는 비율 약 ${Math.round(A.netMonth / (x.rent * M) * 100)}%`,
        };
      },
    },
    leave: {
      in: [['wage', '월급(통상임금)', '만 원', 300], ['days', '남은 연차', '일', 5], ['promoted', '회사가 서면 사용 촉진 2번 다 했나요?', '', 'no', ['no', '아니요·모름', 'yes', '네, 다 했어요']]],
      slider: ['남은 연차가 이만큼이면?', 1, 25, 1, 10, (v) => `${v}일`],
      run(x, s) {
        const p = x.promoted === 'yes';
        const A = C.annualLeave({ monthlyWage: x.wage * M, days: x.days, promoted: p });
        const B = C.annualLeave({ monthlyWage: x.wage * M, days: s, promoted: p });
        const N = C.annualLeave({ monthlyWage: x.wage * M, days: x.days });
        return {
          big: won(A.pay), bigLabel: p ? '촉진 다 했으면 보상 의무 없음·예외 있음' : '계산상 연차수당(세전, 약)', bad: p,
          rows: [['하루 통상임금', won(A.daily)], ['계산식', `월급 ÷ 209 × 8 × ${x.days}일`], ['촉진 안 했을 때', won(N.pay)]],
          a: [`${x.days}일`, A.pay], b: [`${s}일`, B.pay],
          note: '5명 이상 회사·1년 80% 이상 출근 기준 · 회사마다 다를 수 있어요',
        };
      },
    },
    overseas: {
      in: [['depart', '출국일', '', '2027-01-10', 'date'], ['back', '입국일', '', '2027-03-25', 'date'], ['premium', '월 건강보험료', '만 원', 15]],
      slider: ['며칠 더 있다 오면?', 0, 120, 1, 56, (v) => `${v}일 더`],
      run(x, s) {
        const A = C.overseas({ depart: x.depart, back: x.back, monthlyPremium: x.premium * M });
        const back2 = addDays(x.back, s);
        const B = C.overseas({ depart: x.depart, back: back2, monthlyPremium: x.premium * M });
        return {
          big: won(A.saved), bigLabel: A.ok ? `${A.months}달 내 몫 면제(1인 세대 기준)` : '3개월이 안 돼 면제 없음', bad: !A.ok,
          rows: [['체류 일수', `${A.stayDays}일`], ['3개월 조건', A.ok ? '충족' : '미충족'], ['혜택', '체류 중 한국 건보 급여 정지']],
          a: [`${md(x.back)} 입국`, A.saved], b: [`${md(back2)} 입국`, B.saved],
          note: B.ok ? `${md(back2)}에 오면 ${B.months}달 면제` : `${md(back2)}에 와도 3개월 미만`,
        };
      },
    },
    card: {
      in: [['gross', '총급여(연)', '만 원', 4000], ['credit', '신용카드 사용(연)', '만 원', 2000], ['debit', '체크카드·현금영수증(연)', '만 원', 0]],
      slider: ['같은 돈에서 체크카드 비율', 0, 100, 5, 50, (v) => `${v}%`],
      run(x, s) {
        const A = C.card({ gross: x.gross * M, credit: x.credit * M, debit: x.debit * M });
        const tot = x.credit + x.debit;
        const B = C.card({ gross: x.gross * M, credit: tot * (100 - s) / 100 * M, debit: tot * s / 100 * M });
        return {
          big: won(A.saved), bigLabel: `세금이 줄어드는 돈(약, 세율 ${(A.rate * 100).toFixed(1)}% 가정)`,
          rows: [['최저사용금액(25%)', won(A.min)], ['소득공제액', won(A.ded)], ['한도', won(A.limit)]],
          a: ['지금 쓴 그대로', A.saved], b: [`체크 ${s}%로 썼다면`, B.saved],
          note: `차이 약 ${won(Math.abs(B.saved - A.saved))}`,
        };
      },
    },
  };

  // 4주차
  Object.assign(VIEWS, {
    weekly: {
      in: [['hourly', '시급', '원', 10700], ['hours', '계약서에 정한 일주일 시간', '시간', 15]],
      slider: ['주 몇 시간과 비교할까요?', 1, 40, 1, 14, (v) => `주 ${v}시간`],
      run(x, s) {
        const A = C.weekly({ hourly: x.hourly, hours: x.hours }), B = C.weekly({ hourly: x.hourly, hours: s });
        return {
          f: won1, big: won1(A.pay), bigLabel: '일주일 급여(세금·보험료 떼기 전)', bad: !A.holiday,
          rows: [['일한 시간만', won1(A.base)], ['주휴수당', A.holiday ? `${won1(A.extra)} (${+A.holiday.toFixed(1)}시간분)` : '0원 (주 15시간 미만)'], ['한 달로 치면(4.345주)', won(A.pay * 4.345)]],
          a: [`주 ${x.hours}시간`, A.pay], b: [`주 ${s}시간`, B.pay],
          note: `일주일 차이 ${won1(Math.abs(A.pay - B.pay))} · 정한 날에 다 나온 주 기준`,
        };
      },
    },
    inherit: {
      in: [['price', '주택 공시가격', '만 원', 50000], ['home', '물려받는 사람 가구에 집이 있나요?', '', 'yes', ['yes', '네, 있어요', 'no', '아니요, 무주택 가구예요']]],
      slider: ['공시가격이 이만큼이면?', 5000, 200000, 1000, 30000, (v) => won(v * M)],
      run(x, s) {
        const n = x.home === 'no', f = (p, noHome) => C.inherit({ price: p * M, noHome });
        const A = f(x.price, n), B = f(s, n), Y = f(x.price, false), N = f(x.price, true);
        return {
          big: won(A.tax), bigLabel: '상속 취득세 + 지방교육세(약)',
          rows: [['집 있는 가구', won(Y.tax)], ['무주택 가구(조건 충족)', won(N.tax)], ['차이', won(Y.tax - N.tax)]],
          a: [won(x.price * M), A.tax], b: [won(s * M), B.tax],
          note: '집 한 채를 한 사람이 단독 상속·전용 85㎡ 이하 기준 · 고급주택은 특례 없음',
        };
      },
    },
    cartax: {
      in: [['yearly', '1년 자동차세(지방교육세 빼고)', '원', 300000]],
      slider: ['그 돈을 예금에 넣는다면 금리는?', 0, 10, 0.5, 3, (v) => `연 ${v}%`],
      run(x, s) {
        const A = C.carTax({ yearly: x.yearly, rate: s / 100 });
        return {
          f: won1, big: '약 ' + won1(A.saved), bigLabel: '1월에 한 번에 내면 줄어드는 자동차세',
          rows: [['1월에 낼 돈(약)', won1(A.pay)], ['계산식', '세액 × 5% × 334일 ÷ 365일'], ['지방교육세', '따로 더 줄어요']],
          a: ['1월에 한 번에 내기', A.saved], b: [`예금 연 ${s}%`, A.interest],
          note: `예금 이자는 세금 떼기 전 · 차이 약 ${won1(Math.abs(A.saved - A.interest))}`,
        };
      },
    },
  });

  const P = JSON.parse(document.getElementById('page-data').textContent);
  const V = VIEWS[P.view];
  const $ = (id) => document.getElementById(id);
  const form = $('inputs');
  V.in.forEach(([k, label, unit, def, kind]) => {
    const id = 'f_' + k;
    let field;
    if (Array.isArray(kind)) {
      field = `<select id="${id}">${kind.reduce((h, v, i) => i % 2 ? h : h + `<option value="${v}">${kind[i + 1]}</option>`, '')}</select>`;
    } else {
      field = `<input id="${id}" type="${kind === 'date' ? 'date' : 'number'}" inputmode="numeric" value="${def}" ${kind ? '' : 'min="0"'}>`;
    }
    form.insertAdjacentHTML('beforeend', `<label for="${id}">${label}</label><div class="fld">${field}${unit ? `<span>${unit}</span>` : ''}</div>`);
  });
  const [sl, smin, smax, sstep, sdef, sfmt] = V.slider;
  $('sl_label').textContent = sl;
  Object.assign($('slider'), { min: smin, max: smax, step: sstep, value: sdef });

  let used = false, last;
  function draw() {
    const x = {};
    V.in.forEach(([k, , , def, kind]) => { const v = $('f_' + k).value; x[k] = kind === 'date' || Array.isArray(kind) ? (v || def) : Math.max(0, +v || 0); });
    const s = +$('slider').value;
    $('sl_val').textContent = sfmt(s);
    const r = last = V.run(x, s);
    $('big').textContent = r.big;
    $('big').classList.toggle('bad', !!r.bad);
    $('big_label').textContent = r.bigLabel;
    $('rows').innerHTML = r.rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    const max = Math.max(r.a[1], r.b[1], r.line || 0, 1);
    const bar = (cls, [name, v]) => `<div class="bar ${cls}"><span class="nm">${name}</span><span class="track"><i style="width:${Math.max(2, v / max * 100)}%"></i>${r.line ? `<em style="left:${r.line / max * 100}%"></em>` : ''}</span><b>${(r.f || won)(v)}</b></div>`;
    $('ab').innerHTML = bar('a', r.a) + bar('b', r.b);
    $('ab_note').textContent = r.note;
    if (!used) { used = true; } else if (window.ev) ev('calc_use', { tool: P.slug });
  }
  form.addEventListener('input', draw);
  $('slider').addEventListener('input', draw);
  draw();

  // 결과 카드 이미지 저장 (canvas, 서버로 안 보냄)
  $('save').addEventListener('click', async () => {
    await document.fonts.ready;
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), F = '"Pretendard Variable",Pretendard,"Malgun Gothic",sans-serif';
    g.fillStyle = '#fbf8f0'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#16181d'; g.fillRect(0, 0, W, 200);
    g.fillStyle = '#fff'; g.font = `800 52px ${F}`; g.fillText(P.h1.length > 18 ? P.h1.slice(0, 18) + '…' : P.h1, 70, 125);
    g.fillStyle = '#4b5563'; g.font = `600 40px ${F}`; g.fillText(last.bigLabel.slice(0, 26), 70, 320);
    g.fillStyle = last.bad ? '#d8443a' : '#16181d'; g.font = `900 130px ${F}`; g.fillText(last.big, 70, 470);
    g.font = `600 40px ${F}`;
    last.rows.forEach(([k, v], i) => { g.fillStyle = '#4b5563'; g.fillText(k, 70, 600 + i * 70); g.fillStyle = '#14211a'; g.fillText(String(v).slice(0, 22), 520, 600 + i * 70); });
    const max = Math.max(last.a[1], last.b[1], 1);
    [[last.a, '#3c6fb6'], [last.b, '#c9772f']].forEach(([[n, v], col], i) => {
      const y = 880 + i * 130;
      g.fillStyle = '#14211a'; g.font = `700 38px ${F}`; g.fillText(n, 70, y);
      g.fillStyle = '#e3e7e4'; g.fillRect(70, y + 22, 940, 44);
      g.fillStyle = col; g.fillRect(70, y + 22, Math.max(8, v / max * 940), 44);
      g.fillStyle = '#14211a'; g.font = `800 38px ${F}`; g.textAlign = 'right'; g.fillText((last.f || won)(v), 1010, y); g.textAlign = 'left';
    });
    g.fillStyle = '#4b5563'; g.font = `500 32px ${F}`;
    g.fillText('가정을 넣은 대략 계산 · 실제와 다를 수 있어요', 70, 1200);
    g.fillStyle = '#16181d'; g.font = `800 36px ${F}`; g.fillText(`fundmoney8.com/ideuk/${P.slug}`, 70, 1270);
    const a = document.createElement('a'); a.download = `ideuk_${P.slug}.png`; a.href = c.toDataURL('image/png'); a.click();
    if (window.ev) ev('card_save', { tool: P.slug });
  });
  // 1초 퀴즈: 누르면 정답 표시 (입력 0개, 저관여)
  const qz = $('quiz');
  if (qz) qz.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => {
    if (qz.classList.contains('done')) return;
    qz.querySelectorAll('button').forEach((x) => { x.className = x.dataset.r === '1' ? 'right' : (x === b ? 'wrong' : ''); });
    qz.classList.add('done');
    if (window.ev) ev('quiz_answer', { tool: P.slug, correct: b.dataset.r === '1' });
  }));
})();
