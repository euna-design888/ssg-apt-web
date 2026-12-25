// 이득편집부 계산 블록 창고 — 모든 금액 단위 = 원. 브라우저(window.IDEUK)·node(require) 둘 다.
// 시험 = calc_test.js (원고 장면표의 예시값과 일치해야 배포). 블록을 고치면 시험부터 돌린다.
(function (root) {
  const M = 10000; // 만 원

  // 구간표 [상한, 누진 기본액, 세율] — 상한 오름차순
  function bracket(x, table) {
    let lo = 0;
    for (const [hi, base, rate] of table) {
      if (x <= hi) return base + (x - lo) * rate;
      lo = hi;
    }
  }
  // 소득세법 제55조 제1항 (종합소득세율)
  const INCOME_TAX = [
    [1400 * M, 0, 0.06], [5000 * M, 84 * M, 0.15], [8800 * M, 624 * M, 0.24],
    [15000 * M, 1536 * M, 0.35], [30000 * M, 3706 * M, 0.38], [50000 * M, 9406 * M, 0.40],
    [100000 * M, 17406 * M, 0.42], [Infinity, 38406 * M, 0.45],
  ];
  const incomeTax = (base) => base <= 0 ? 0 : bracket(base, INCOME_TAX);
  const marginalRate = (base) => INCOME_TAX.find(([hi]) => base <= hi)[2];

  // ① 연봉 실수령액 (2027 4대보험 + 소득세 연환산 근사, 간이세액표와 ±수만 원 차이)
  // 요율: 2주_01 원고(국민연금 10%·건보 7.19%·장기요양 0.9994%·고용 근로자 0.9%) — 근로자 몫 = 절반
  // ponytail: 간이세액표 칸 값이 아니라 연 정산식으로 근사. 칸별 정확도가 필요하면 별표2 표를 통째로 넣을 것.
  const PENSION_CAP = 659 * M; // 기준소득월액 상한 — 보건복지부고시 제2026-31호(2026.7~2027.6). 매년 7월 갱신
  function salary({ annual, mealFree = 20 * M, family = 1 }) {
    const month = annual / 12;
    const base = Math.max(0, month - mealFree); // 비과세 뺀 보수월액
    const pension = Math.min(base, PENSION_CAP) * 0.05;
    const health = base * 0.03595;
    const care = base * 0.009994 / 2;
    const employ = base * 0.009;
    const insurance = pension + health + care + employ;
    // 연 정산식 (소득세법 제47·55·59조)
    const gross = base * 12;
    const earnDed = Math.min(20000 * M, bracket(gross, [
      [500 * M, 0, 0.7], [1500 * M, 350 * M, 0.4], [4500 * M, 750 * M, 0.15],
      [10000 * M, 1200 * M, 0.05], [Infinity, 1475 * M, 0.02]]));
    // 간이세액표 작성식의 특별소득공제 등(1인 기준 근사)
    const special = gross <= 3000 * M ? 310 * M + gross * 0.04
      : gross <= 4500 * M ? 310 * M + gross * 0.04 - (gross - 3000 * M) * 0.05
      : gross <= 7000 * M ? 310 * M + gross * 0.015
      : 310 * M + gross * 0.005;
    const taxBase = Math.max(0, gross - earnDed - 150 * M * family - pension * 12 - special);
    const calc = incomeTax(taxBase);
    const credit = Math.min(
      calc <= 130 * M ? calc * 0.55 : 71.5 * M + (calc - 130 * M) * 0.3,
      gross <= 3300 * M ? 74 * M
        : gross <= 7000 * M ? Math.max(66 * M, 74 * M - (gross - 3300 * M) * 0.008)
        : gross <= 12000 * M ? Math.max(50 * M, 66 * M - (gross - 7000 * M) / 2)
        : Math.max(20 * M, 50 * M - (gross - 12000 * M) / 2));
    const tax = Math.max(0, calc - credit) / 12;
    const local = tax * 0.1; // 지방세법 제92조
    const net = month - insurance - tax - local;
    return { month, pension, health, care, employ, insurance, tax, local, net, taxBase, gross };
  }

  // ② 증여세 + 혼인공제 (상속세 및 증여세법 제53조·제53조의2·제26조·제69조)
  // monthsFromReport: 증여일 − 혼인신고일 (개월, 음수 = 신고 전). ±24개월 안이면 혼인공제 1억
  const GIFT_TAX = [[10000 * M, 0, 0.1], [50000 * M, 1000 * M, 0.2], [100000 * M, 9000 * M, 0.3],
    [300000 * M, 24000 * M, 0.4], [Infinity, 104000 * M, 0.5]];
  function giftTax({ amount, monthsFromReport = null, priorGift = 0 }) {
    const basic = Math.max(0, 5000 * M - priorGift);
    const marriage = monthsFromReport !== null && Math.abs(monthsFromReport) <= 24 ? 10000 * M : 0;
    const taxBase = Math.max(0, amount - basic - marriage);
    const calc = taxBase ? bracket(taxBase, GIFT_TAX) : 0;
    const tax = calc * 0.97; // 신고세액공제 3%
    return { basic, marriage, taxBase, calc, tax };
  }

  // ③ 건보 피부양자 소득 요건 (시행규칙 별표1의2: 합산소득 연 2천만 이하, 공적연금 100% 반영)
  function dependent({ monthlyPension, otherAnnual = 0 }) {
    const annual = monthlyPension * 12 + otherAnnual;
    const limit = 2000 * M;
    return { annual, limit, ok: annual <= limit, gap: limit - annual };
  }

  // ④ 월세 임대소득 실수익 (가정: 필요경비 직접 입력, 각종 공제 무시) 소득세법 제55조 + 지방세 10%
  function rental({ monthlyRent, annualCost }) {
    const income = monthlyRent * 12;
    const taxBase = Math.max(0, income - annualCost);
    const tax = incomeTax(taxBase);
    const local = tax * 0.1;
    const net = income - annualCost - tax - local;
    return { income, taxBase, tax, local, net, netMonth: net / 12, rate: marginalRate(taxBase) };
  }

  // ⑤ 미사용 연차수당 (월 209시간·1일 8시간, 근로기준법 제60·61조)
  // promoted = 회사가 제61조 사용 촉진(서면 촉구 + 시기 지정)을 다 했으면 보상 의무 없음
  function annualLeave({ monthlyWage, days, promoted = false }) {
    const daily = Math.round(monthlyWage / 209 * 8);
    const pay = promoted ? 0 : Math.round(monthlyWage / 209 * 8 * days);
    return { daily, pay };
  }

  // ⑥ 해외 체류 건보료 면제 (시행령 제44조의2: 3개월 이상 · 법 제74조: 출국 다음 달 ~ 입국한 달, 1일 입국은 그 달 제외)
  // 날짜 = 'YYYY-MM-DD'. ponytail: "입국 달 급여 받고 재출국" 예외는 화면 안내로만.
  function overseas({ depart, back, monthlyPremium }) {
    const d = new Date(depart + 'T00:00:00'), b = new Date(back + 'T00:00:00');
    const three = new Date(d); three.setMonth(three.getMonth() + 3);
    const stayDays = Math.round((b - d) / 864e5);
    if (b < three) return { ok: false, months: 0, saved: 0, stayDays };
    let months = (b.getFullYear() - d.getFullYear()) * 12 + b.getMonth() - d.getMonth(); // 출국 다음 달 ~ 입국 달
    if (b.getDate() === 1) months -= 1;
    return { ok: true, months, saved: months * monthlyPremium, stayDays };
  }

  // ⑦ 카드 소득공제 (조세특례제한법 제126조의2, 전통시장·대중교통·문화 0 가정)
  // 세율 = ① 블록의 과세표준으로 한계세율을 잡고 지방세 10% 더함
  function card({ gross, credit, debit }) {
    const min = gross * 0.25;
    let ded = credit * 0.15 + debit * 0.30;
    if (credit + debit <= min) ded = 0;
    else if (min <= credit) ded -= min * 0.15;
    else ded -= credit * 0.15 + (min - credit) * 0.30;
    const limit = gross <= 7000 * M ? 300 * M : 250 * M;
    ded = Math.min(Math.max(0, ded), limit);
    const rate = marginalRate(salary({ annual: gross + 240 * M }).taxBase) * 1.1;
    return { min, ded, limit, rate, saved: ded * rate };
  }

  // ⑧ 주휴수당 (근로기준법 제55조·제18조 제3항, 시행령 별표2 비례) — 주 15시간 이상·개근, 통상근로자 주 40시간 가정
  function weekly({ hourly, hours }) {
    const holiday = hours >= 15 ? Math.min(hours, 40) / 40 * 8 : 0;
    return { holiday, base: hours * hourly, extra: holiday * hourly, pay: (hours + holiday) * hourly };
  }

  // ⑨ 상속 주택 취득세 (지방세법 제11·15·151조) — 전용 85㎡ 이하, 고급주택 아님, 과세표준 = 공시가격
  function inherit({ price, noHome }) {
    const rate = noHome ? 0.008 : 0.028, edu = 0.0016;
    return { rate, acq: price * rate, edu: price * edu, tax: price * (rate + edu) };
  }

  // ⑩ 자동차세 1월 연납 공제 (지방세법 시행령 제125조, 이자율 5%, 2월 1일~12월 31일 334일)
  // 예금 이자 비교 = 6월·12월에 낼 돈을 절반씩 5개월·11개월 넣어 둔 이자(세전)
  function carTax({ yearly, rate = 0 }) {
    const saved = yearly * 0.05 * 334 / 365;
    return { saved, pay: yearly - saved, interest: yearly / 2 * rate * (5 + 11) / 12 };
  }

  const api = { M, incomeTax, marginalRate, salary, giftTax, dependent, rental, annualLeave, overseas, card, weekly, inherit, carTax };
  if (typeof module !== 'undefined') module.exports = api; else root.IDEUK = api;
})(this);
