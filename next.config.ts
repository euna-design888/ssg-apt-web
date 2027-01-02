import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // public/family/index.html(추석 가족 사주 관계도, 원본은 family-saju-map 레포)을 /family로 노출
  async rewrites() {
    return {
      // gold.fundmoney8.com 전용: 같은 프로젝트의 public/gold/ 정적 사이트(금은 거래 가이드)를 이 주소의 루트로 보여준다.
      // beforeFiles여야 루트("/")가 앱 홈보다 먼저 이 규칙에 걸린다. 다른 주소(www 등)에는 영향 없음.
      beforeFiles: [
        // 2026-10-16 도메인 개편: gold는 gold.bluepalpal.com으로 이전 중(2주간 옛 주소 병행). host 값은 정규식
        { source: "/", has: [{ type: "host" as const, value: "gold\\.(fundmoney8|bluepalpal)\\.com" }], destination: "/gold/index.html" },
        { source: "/:path((?!_next|gold/).*)", has: [{ type: "host" as const, value: "gold\\.(fundmoney8|bluepalpal)\\.com" }], destination: "/gold/:path" },
        // apt.bluepalpal.com 전용(청약 허브): 이 호스트만 자기 robots·사이트맵을 쓴다
        { source: "/robots.txt", has: [{ type: "host" as const, value: "apt.bluepalpal.com" }], destination: "/robots-apt.txt" },
        { source: "/sitemap.xml", has: [{ type: "host" as const, value: "apt.bluepalpal.com" }], destination: "/apt-sitemap.xml" },
        // family.fundmoney8.com 전용: public/family/ (가족사주)
        { source: "/", has: [{ type: "host" as const, value: "family.fundmoney8.com" }], destination: "/family/index.html" },
        { source: "/:path((?!_next|family|f\\d*$|fb$|fc$|fk$|privacy).*)", has: [{ type: "host" as const, value: "family.fundmoney8.com" }], destination: "/family/:path" },
        // trip.fundmoney8.com 전용: public/trip/ 정적 사이트(여행 모아보기)를 이 주소의 루트로 (gold와 같은 방식)
        { source: "/", has: [{ type: "host" as const, value: "trip.fundmoney8.com" }], destination: "/trip/index.html" },
        { source: "/:path((?!_next|trip|festival|camping|privacy).*)", has: [{ type: "host" as const, value: "trip.fundmoney8.com" }], destination: "/trip/:path" },
        // ideuk.fundmoney8.com 전용: public/ideuk/ 이득편집부(글+계산기). 글 주소 /<slug>, 자산은 /ideuk/… 그대로 (12/19)
        { source: "/", has: [{ type: "host" as const, value: "ideuk.fundmoney8.com" }], destination: "/ideuk/index.html" },
        { source: "/:f(sitemap\\.xml|robots\\.txt)", has: [{ type: "host" as const, value: "ideuk.fundmoney8.com" }], destination: "/ideuk/:f" },
        { source: "/:slug((?!_next|ideuk|privacy)[a-z-]+)", has: [{ type: "host" as const, value: "ideuk.fundmoney8.com" }], destination: "/ideuk/:slug.html" },
        // toodul.bluepalpal.com 전용: public/toodul/ 투덜이 연구소 자료실 (12/24)
        { source: "/", has: [{ type: "host" as const, value: "toodul.bluepalpal.com" }], destination: "/toodul/index.html" },
        { source: "/:path((?!_next|toodul/).*)", has: [{ type: "host" as const, value: "toodul.bluepalpal.com" }], destination: "/toodul/:path" },
      ],
      afterFiles: [
        { source: "/family", destination: "/family/index.html" },
        { source: "/airport", destination: "/airport/index.html" },
        { source: "/camping", destination: "/camping/index.html" },
        { source: "/eyoung", destination: "/eyoung/index.html" },
        { source: "/naepda", destination: "/naepda/index.html" },
        { source: "/deok10", destination: "/deok10/index.html" },
        { source: "/suneung", destination: "/suneung/index.html" },
        { source: "/trip", destination: "/trip/index.html" },
        { source: "/privacy", destination: "/privacy/index.html" },
      ],
      fallback: [],
    };
  },
  // 스레드 홍보용 짧은 링크: /f1~/f80 → 글 버전별 추적 꼬리표가 붙은 /family (임시 이동이라 GA에 UTM이 남음)
  async redirects() {
    // 2026-10-30 옛 주소 301: 청약·온누리 → apt.bluepalpal.com, 가족사주 → family.fundmoney8.com, gold 전체 → gold.bluepalpal.com
    const www = [{ type: "host" as const, value: "www\\.fundmoney8\\.com" }];
    const FAM = "https://family.fundmoney8.com/";
    const APT = "https://apt.bluepalpal.com";
    return [
      { source: "/:path*", has: [{ type: "host" as const, value: "gold\\.fundmoney8\\.com" }], destination: "https://gold.bluepalpal.com/:path*", permanent: true },
      { source: "/", has: www, destination: `${APT}/`, permanent: true },
      { source: "/cheongyak/:path*", has: www, destination: `${APT}/cheongyak/:path*`, permanent: true },
      { source: "/apt/:path*", has: www, destination: `${APT}/apt/:path*`, permanent: true },
      { source: "/onnuri", has: www, destination: `${APT}/onnuri`, permanent: true },
      { source: "/family", has: www, destination: FAM, permanent: true },
      // 이득편집부 글 주소는 ideuk.fundmoney8.com (12/19). 자산(/ideuk/*.css 등)은 그대로 둔다
      { source: "/ideuk", has: www, destination: "https://ideuk.fundmoney8.com/", permanent: true },
      { source: "/ideuk/:slug([a-z-]+)", has: www, destination: "https://ideuk.fundmoney8.com/:slug", permanent: true },
      { source: "/ideuk/:slug([a-z-]+).html", has: www, destination: "https://ideuk.fundmoney8.com/:slug", permanent: true },
      { source: "/family/:path*", has: www, destination: `${FAM}:path*`, permanent: true },
      // 짧은 링크는 새 주소로 바로 보낸다(2단 이동·UTM 유실 방지)
      ...Array.from({ length: 80 }, (_, i) => ({
        source: `/f${i + 1}`,
        destination: `${FAM}?utm_source=threads&utm_campaign=chuseok&utm_content=v${i + 1}`,
        permanent: false,
      })),
      // 스레드 공통 링크(모든 계정 고정댓글에 같은 링크, 계정별 성과는 스레드 조회수로 봄)
      { source: "/f", destination: `${FAM}?utm_source=threads&utm_campaign=chuseok2`, permanent: false },
      // 커플·부부 궁합 모드 (명절 밖 상시 홍보용)
      { source: "/fc", destination: `${FAM}?m=c&utm_source=threads&utm_campaign=couple`, permanent: false },
      // 우리 아이 기질 & 부모 궁합 모드
      { source: "/fk", destination: `${FAM}?m=k&utm_source=threads&utm_campaign=kid`, permanent: false },
      // 오늘의 운수(storyprom_gold) 전용 — 이 계정 유입만 따로 세기 위한 주소 (10/20). g = gold, gc = gold 커플 모드
      { source: "/fg", destination: `${FAM}?utm_source=threads&utm_campaign=gold1`, permanent: false },
      { source: "/fgc", destination: `${FAM}?m=c&utm_source=threads&utm_campaign=gold1&utm_content=couple`, permanent: false },
      // 네이버 블로그 글 전용
      { source: "/fb", destination: `${FAM}?utm_source=naver_blog&utm_campaign=chuseok`, permanent: false },
      // 축제 가는 법 스레드 고정댓글 (e = event): 진주남강유등축제 / 횡성한우축제
      // 2026-11-23 축제 길잡이 접음: 옛 축제 주소·짧은 링크는 놀멍지도 숙소 허브로 (307, 되돌리기 쉬움)
      { source: "/festival", destination: "https://trip.fundmoney8.com/", permanent: false },
      { source: "/festival/:path*", destination: "https://trip.fundmoney8.com/", permanent: false },
      { source: "/ej", destination: "https://trip.fundmoney8.com/?utm_source=threads&utm_campaign=festival_jinju", permanent: false },
      { source: "/eh", destination: "https://trip.fundmoney8.com/?utm_source=threads&utm_campaign=festival_hoengseong", permanent: false },
    ];
  },
};

export default nextConfig;
