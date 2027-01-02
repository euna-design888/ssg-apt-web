import { MetadataRoute } from "next";
import { ITEMS, BASIS, SIDO_SLUG, sidoCounts } from "@/lib/cheongyak";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.fundmoney8.com"; // 대표 주소는 www (루트는 www로 리다이렉트)
  const now = new Date();

  const complexes = [
    "복정역세권-B1",
    "인천계양-A6",
    "파주운정3-A20",
    "의왕월암-A1",
    "수원당수-A5",
    "고양장항-A1",
    "성남복정2-A1",
    "군포대야미-A2",
  ];

  const complexUrls = complexes.map((id) => ({
    url: `${baseUrl}/apt/${encodeURIComponent(id)}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  // 10/12: 청약홈 공공데이터 단지·지역·이번 주 페이지 (매일 갱신)
  const cheongyakUrls = [
    { url: `${baseUrl}/cheongyak/this-week`, lastModified: new Date(BASIS), changeFrequency: "daily" as const, priority: 0.9 },
    { url: `${baseUrl}/cheongyak/region`, lastModified: new Date(BASIS), changeFrequency: "daily" as const, priority: 0.9 },
    ...Object.entries(SIDO_SLUG).filter(([name]) => (sidoCounts()[name] || 0) > 0).map(([, s]) => ({ url: `${baseUrl}/cheongyak/region/${s}`, lastModified: new Date(BASIS), changeFrequency: "daily" as const, priority: 0.7 })),
    ...ITEMS.map((c) => ({ url: `${baseUrl}/cheongyak/${c.id}`, lastModified: new Date(BASIS), changeFrequency: "daily" as const, priority: 0.8 })),
  ];

  // 2026-10-16 도메인 개편: 청약 허브(/, /cheongyak, /apt, /onnuri)는 apt.bluepalpal.com 사이트맵(/apt-sitemap.xml)으로, 가족사주는 family.fundmoney8.com으로 이전 → 여기서 제외
  const all = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 1.0,
    },
    ...cheongyakUrls,
    {
      url: `${baseUrl}/onnuri`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.9,
    },
    {
      url: `${baseUrl}/family`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: 0.9,
    },
    ...["/airport", "/airport/incheon.html", "/airport/gimpo.html"].map((p) => ({
      url: `${baseUrl}${p}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    // 축제 가는 법 (원본 festival-guide 레포, 목록은 WEB_축제길잡이/sitemap_경로.md) — 대표 주소 www로 직접
    ...["", "/geumsan-insam.html", "/baekje-culture.html", "/jinju-lantern.html", "/hoengseong-hanwoo.html",
      "/boeun-jujube.html", "/daejeon-bread.html", "/mungyeong-apple.html", "/sacheon-airshow.html",
      "/gimcheon-gimbap.html", "/cheongsong-apple.html", "/busan-fireworks.html",
      ...["seoul", "busan", "daegu", "incheon", "gwangju", "daejeon", "ulsan", "sejong", "gyeonggi", "gangwon",
        "chungbuk", "chungnam", "jeonbuk", "jeonnam", "gyeongbuk", "gyeongnam", "jeju"].map((r) => `/region/${r}.html`),
    ].map((p) => ({
      url: `https://www.fundmoney8.com/festival${p}`,
      lastModified: now,
      changeFrequency: "daily" as const,
      priority: p.startsWith("/region") ? 0.7 : 0.8,
    })),
    // 캠핑 길잡이 (원본 camping-guide 레포, 상세 목록은 WEB_캠핑길잡이/sitemap_경로.md)
    ...["", "/foresttrip-national-weekend-lottery-nov.html", "/foresttrip-yumyeongsan.html", "/foresttrip-cheongtaesan.html",
      "/foresttrip-saneum.html", "/foresttrip-daegwallyeong.html", "/foresttrip-jungmisan.html",
      "/knps-seoraksan-seorakdong.html", "/knps-jirisan-dalgung.html", "/knps-chiaksan-guryong.html",
      "/knps-taean-mongsanpo-hakampo.html", "/knps-bukhansan-sagimak.html",
      "/seoul-noeul-camping.html", "/seoul-jungnang-camping-forest.html",
      "/gapyeong-jaraseom-autocamping.html", "/yeoncheon-hantangang-autocamping.html"].map((p) => ({
      url: `https://www.fundmoney8.com/camping${p}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    // 여행 모아보기 (축제·캠핑·단풍 허브, 원본 trip-guide 레포)
    { url: "https://www.fundmoney8.com/trip", lastModified: now, changeFrequency: "daily" as const, priority: 0.9 },
    // 냅다 담기 쇼핑쇼츠 상품 허브 (원본 naepda-damgi-shop 레포, WEB_냅다담기)
    { url: "https://www.fundmoney8.com/naepda", lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 },
    // 덕템게시판 쇼츠 상품 페이지 (원본 WEB_덕템게시판)
    { url: "https://www.fundmoney8.com/deok10", lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 },
    // 수험생 할인 모아보기 (원본 suneung-discount 레포, WEB_수험생할인)
    { url: "https://www.fundmoney8.com/suneung", lastModified: now, changeFrequency: "daily" as const, priority: 0.8 },
    { url: `${baseUrl}/privacy`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.2 },
    ...complexUrls,
  ];
  return all.filter((e) => e.url !== baseUrl && !/\/(cheongyak|apt|onnuri|family)(\/|$)/.test(e.url));
}
