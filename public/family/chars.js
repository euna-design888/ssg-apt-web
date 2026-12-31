// 오행 캐릭터 5개 (나무, 불, 흙, 쇠, 물). 우리가 직접 그린 그림이라 저작권 걱정이 없다. 먹선에 색 하나씩
const L='stroke="#17191a" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"';
// 얼굴: x,y = 두 눈 사이 가운데
const face=(x,y,cheek,mouth)=>`<g fill="#17191a"><ellipse cx="${x-13}" cy="${y}" rx="4.6" ry="5.8"/><ellipse cx="${x+13}" cy="${y}" rx="4.6" ry="5.8"/></g><g fill="#fff"><circle cx="${x-11.3}" cy="${y-2.2}" r="1.8"/><circle cx="${x+14.7}" cy="${y-2.2}" r="1.8"/></g><g fill="${cheek}"><ellipse cx="${x-23}" cy="${y+9}" rx="5.5" ry="3.6"/><ellipse cx="${x+23}" cy="${y+9}" rx="5.5" ry="3.6"/></g>${mouth||`<path d="M${x-5} ${y+7}q5 6 10 0" fill="none" ${L} style="stroke-width:3.2"/>`}`;
const open=(x,y)=>`<path d="M${x-6} ${y+6}h12q-1 9-6 9t-6-9z" fill="#a92a20" ${L} style="stroke-width:2.8"/>`;
const feet=(y,a=48,b=72)=>`<path d="M${a} ${y}v8q0 3-6 3M${b} ${y}v8q0 3 6 3" fill="none" ${L}/>`;
const ART=[
  // 나무: 몽글몽글한 나무와 머리 위 새잎
  `<path d="M51 84h18v23h-18z" fill="#b98a5a" ${L}/><path d="M60 24q-2-12 8-17q8 9-8 17zM60 24q0-9-10-12q-3 10 10 12z" fill="#a8d06b" ${L} style="stroke-width:3.6"/><path d="M60 24c12-3 22 4 24 13c13 1 20 13 15 24c4 13-7 25-20 23c-10 8-28 8-38 0c-13 2-24-10-20-23c-5-11 2-23 15-24c2-9 12-16 24-13z" fill="#6fb37c" ${L}/>${face(60,58,'#f0a58f')}`,
  // 불: 통통한 불꽃
  `${feet(100)}<path d="M57 9c6 14 20 18 24 32c3-3 4-7 4-11c13 14 18 30 13 46c-5 17-20 27-38 27s-34-10-38-27c-4-15 2-27 11-37c1 6 3 9 6 11c-1-16 8-30 18-41z" fill="#ee7350" ${L}/><path d="M60 55c13 8 22 17 21 28c-1 10-10 15-21 15s-20-5-21-15c-1-11 8-20 21-28z" fill="#ffd27a"/>${face(60,74,'#f59a7c',open(60,74))}`,
  // 흙: 동글납작한 흙더미와 새싹
  `<path d="M60 40V24M60 27q-3-13-17-12q1 13 17 12zM60 24q2-13 16-13q0 14-16 13z" fill="#8cc474" ${L} style="stroke-width:3.8"/><path d="M60 38c24 0 34 16 39 34c5 17-3 33-20 34c-12 2-26 2-38 0c-17-1-25-17-20-34c5-18 15-34 39-34z" fill="#d8a866" ${L}/><path d="M34 93q6 4 12 1M75 95q6 2 11-3M78 49q5 3 7 7" fill="none" stroke="#a87a41" stroke-width="3.6" stroke-linecap="round"/>${face(60,69,'#ec8f6d')}`,
  // 쇠: 반짝이는 둥근 원석
  `${feet(99)}<path d="M43 24h33q4 0 7 4l15 21q3 5 1 10l-14 37q-2 6-8 6H42q-6 0-8-6L20 59q-2-5 1-10l15-21q3-4 7-4z" fill="#b9c3d2" ${L}/><path d="M38 29l9 17h27l8-17M47 46L23 53M74 46l23 7" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><path d="M99 8q1 9 10 10q-9 1-10 10q-1-9-10-10q9-1 10-10z" fill="#ffd27a" ${L} style="stroke-width:3"/>${face(60,68,'#eda4a0')}`,
  // 물: 물방울
  `${feet(101)}<path d="M62 8c3 17 36 35 36 63c0 20-17 33-38 33s-38-13-38-33c0-26 33-40 40-63z" fill="#6fb0e4" ${L}/><path d="M34 74q0-12 9-21" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>${face(61,72,'#f2a0a8',open(61,72))}`];
// 그림 주소. 이미지 태그와 그림판(결과 이미지)이 같이 쓴다. el = 0 나무, 1 불, 2 흙, 3 쇠, 4 물
export const char=el=>'data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="360" viewBox="0 0 120 120">${ART[el]}</svg>`);
