"""냅다 담기 상품 허브 — AFF_제휴총괄/data/shorts_queue.json(정본, 제작소 shopping_link.py 가 씀) → index.html (정적 1장).
수동: python build.py → bash ../deploy.sh WEB_냅다담기 naepda "msg"  (평소엔 shopping_link.py queue/price 가 자동 호출)
규칙(WEB_수익사이트/CLAUDE.md): 본문 17px·최소 14px, 누르는 곳 52px, 경로는 절대경로(/naepda/...), 광고는 결과 화면에만 → 이 허브는 광고 0칸이라 애드센스 스크립트를 넣지 않는다.
12/10 대표님: 놀멍지도(trip.fundmoney8.com)처럼 인포크링크식 — 프로필 + 상품 줄 목록(최신 위) → 누르면 아래서 올라오는 창에 카드. 카드 id = n<번호>, #n41 링크 그대로 열림.
"""
import json, html, pathlib

HERE = pathlib.Path(__file__).parent
Q = json.loads((HERE.parents[1] / "AFF_제휴총괄" / "data" / "shorts_queue.json").read_text("utf-8"))
BASE = "https://www.fundmoney8.com/naepda"
CH = {"name": "냅다 담기", "url": "https://www.youtube.com/@naepda_damgi", "handle": "@naepda_damgi"}
items = sorted((i for i in Q["items"] if i.get("link")), key=lambda x: x["no"])  # 링크 있는 것만, 1번부터
e = html.escape
# 11/18 대표님: 버튼에 쇼핑몰 상호를 빼고 "가격 보러 가기"(쿠팡 상호 오인 경고 사례, 하입덕 쿠팡 책). 고지문의 "쿠팡 파트너스"는 의무라 유지
PARTNER = {"coupang": "가격 보러 가기", "ali": "가격 보러 가기"}  # 큐 partner 필드(없으면 coupang)
CART = '<svg viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.7L21 8H6.2"/><circle cx="9.5" cy="20" r="1.4"/><circle cx="17.5" cy="20" r="1.4"/></svg>'

CSS = """
:root{--ink:#111;--mute:#5b6070;--line:#e7e8ec;--paper:#f6f7f9;--accent:#FFC21A}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--paper);color:var(--ink);font:17px/1.5 "Pretendard Variable",Pretendard,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all;-webkit-font-smoothing:antialiased;padding:0 16px env(safe-area-inset-bottom)}
a{color:inherit;text-decoration:none}
.wrap{max-width:560px;margin:0 auto;padding:0 0 48px}
.disc{position:sticky;top:0;z-index:6;margin:0 -16px;padding:8px 16px;background:#fff6d6;color:#6b5205;font-size:14px;text-align:center;line-height:1.45}
.prof{text-align:center;margin:24px 0 18px}
.prof .ic{width:96px;height:96px;border-radius:28px;background:var(--accent);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;box-shadow:0 6px 18px rgba(255,194,26,.35)}
.prof .ic svg{width:54px;height:54px}
.prof h1{font-size:28px;margin:0;font-weight:900;letter-spacing:-.02em}
.prof .hd{font-size:17px;font-weight:800;margin:2px 0 6px}
.prof .lead{font-size:16px;color:var(--mute);margin:0}
.top{padding:0 0 14px}
.search{display:flex;align-items:center;gap:10px;background:#fff;border:2px solid var(--line);border-radius:14px;padding:0 14px;height:54px}
.search:focus-within{border-color:var(--ink)}
.search svg{flex:none;color:var(--mute)}
.search input{border:0;outline:0;font:inherit;font-size:17px;width:100%;background:transparent;color:var(--ink)}
#list{display:grid;gap:12px}
.row{display:flex;align-items:center;gap:14px;width:100%;text-align:left;background:#fff;border:0;border-radius:18px;padding:10px 16px 10px 10px;box-shadow:0 1px 2px rgba(0,0,0,.04),0 6px 16px rgba(0,0,0,.06);font:inherit;color:var(--ink);cursor:pointer;min-height:96px}
.row img{width:76px;height:76px;border-radius:12px;object-fit:contain;flex:none;background:#fff;border:1px solid var(--line)}
.row span{display:block;font-size:18px;font-weight:800;line-height:1.35}
.row small{display:block;font-size:15px;color:var(--mute);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.row:active{transform:scale(.99)}
.row[hidden]{display:none}
#stash{display:none}
.ov{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:20;display:flex;align-items:flex-end;justify-content:center}
.ov[hidden]{display:none}
.sheet{background:var(--paper);width:100%;max-width:560px;max-height:92vh;overflow-y:auto;border-radius:22px 22px 0 0;padding:12px 12px calc(16px + env(safe-area-inset-bottom))}
.sheet .x{display:block;margin:0 0 10px auto;min-height:44px;padding:0 16px;border:0;border-radius:999px;background:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer}
.card{background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 1px 2px rgba(0,0,0,.04),0 8px 24px rgba(0,0,0,.06)}
.ph{position:relative;background:#fff;aspect-ratio:1/1;display:flex;align-items:center;justify-content:center;border-bottom:1px solid var(--line)}
.ph img{width:100%;height:100%;object-fit:contain;display:block}
.ph .no{position:absolute;left:14px;top:14px;background:#111;color:#fff;font-weight:800;font-size:15px;padding:6px 11px;border-radius:999px}
.ph .rk{position:absolute;right:14px;top:14px;background:#2457f5;color:#fff;font-size:14px;font-weight:800;padding:5px 10px;border-radius:999px}
.bd{padding:16px 18px 20px}
.hook{display:inline-block;font-size:15px;font-weight:800;color:#6b5205;background:#fff1c2;border-radius:6px;padding:2px 8px;margin:0 0 8px}
.nm{font-size:21px;font-weight:900;line-height:1.3;margin:0 0 8px}
.note{font-size:15px;color:var(--mute);margin:0 0 14px;line-height:1.5}
.pick{font-size:18px;font-weight:900;margin:4px 0 10px}
.btn{display:flex;align-items:center;justify-content:space-between;min-height:54px;border-radius:999px;background:#111;color:#fff;font-size:18px;font-weight:800;padding:0 20px}
.btn::after{content:"→";font-size:20px}
.btn:active{background:#333}
.empty{display:none;text-align:center;color:var(--mute);padding:28px 0}
.foot{font-size:14px;color:var(--mute);text-align:center;padding:26px 0 0;line-height:1.7}
.foot a{text-decoration:underline}
"""


def card(it):
    img = f'<img src="{e(it["image"])}" alt="{e(it["name"])}" loading="lazy">' if it.get("image") else '<span>사진 준비 중</span>'
    rk = '<span class="rk">로켓배송</span>' if it.get("rocket") else ""
    note = f'<p class="note">{e(it["desc"])}</p>' if it.get("desc") else ""  # 큐 note 는 내부 메모 → 공개는 desc 만
    return f'''<article class="card" id="n{it["no"]}" data-q="{e((str(it["no"]) + " " + it["name"] + " " + it.get("hook", "")).lower())}" data-hook="{e(it.get("hook") or it["name"])}" data-img="{e(it.get("image", ""))}">
<a class="ph" href="{e(it["link"])}" rel="nofollow sponsored noopener" target="_blank" onclick="ev('buy_click',{{no:{it["no"]},where:'image'}})"><span class="no">{it["no"]}편</span>{rk}{img}</a>
<div class="bd">{f'<p class="hook">{e(it["hook"])}</p>' if it.get("hook") else ""}<h2 class="nm">{e(it["name"])}</h2>
{note}<p class="pick">영상 속 그 제품 👇</p>
<a class="btn" href="{e(it["link"])}" rel="nofollow sponsored noopener" target="_blank" onclick="ev('buy_click',{{no:{it["no"]},where:'button'}})">{PARTNER.get(it.get("partner", "coupang"), "구매하러 가기")}</a></div>
</article>'''


cards = "\n".join(card(i) for i in items)
title = f"{CH['name']} 상점 🧺 영상 속 그 제품, 번호로 찾기"
desc = f"유튜브 {CH['name']} 쇼핑쇼츠에 나온 제품을 영상 번호 그대로 모았습니다. 이름 검색·번호 선택, 제휴 링크."
page = f'''<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{BASE}">
<meta property="og:type" content="website"><meta property="og:title" content="{e(title)}"><meta property="og:description" content="{e(desc)}"><meta property="og:url" content="{BASE}"><meta property="og:image" content="{BASE}/og.png?v=1119"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' rx='22' fill='%23111'/><text x='50' y='70' font-size='56' text-anchor='middle' fill='%23fff' font-weight='800'>담</text></svg>">
<link rel="stylesheet" as="style" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>{CSS}</style>
<script async src="https://www.googletagmanager.com/gtag/js?id=G-78JGV6PB8S"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments)}}gtag('js',new Date());gtag('config','G-78JGV6PB8S');function ev(n,p){{try{{gtag('event',n,p||{{}})}}catch(_){{}}}}</script>
<script type="application/ld+json">{json.dumps({"@context":"https://schema.org","@type":"ItemList","name":title,"url":BASE,"itemListElement":[{"@type":"ListItem","position":i+1,"name":it["name"],"url":f"{BASE}#n{it['no']}"} for i,it in enumerate(items)]},ensure_ascii=False)}</script>
</head><body>
<p class="disc">이 페이지의 링크는 쿠팡 파트너스 등 제휴 마케팅 링크로, 구매 시 일정액의 수수료를 받습니다.</p>
<main class="wrap">
<header class="prof"><span class="ic" aria-hidden="true">{CART}</span><h1>{e(CH['name'])}</h1><p class="hd">{e(CH['handle'])}</p><p class="lead">영상 속 그 제품 🛒 번호를 눌러 바로 찾아요</p></header>
<div class="top"><label class="search"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="q" type="search" placeholder="번호·제품 이름 (예: 41, 행주)" aria-label="번호나 제품 이름으로 찾기"></label></div>
<div id="list" aria-label="제품 목록"></div>
<p class="empty" id="empty">찾는 제품이 없어요. 번호로 다시 찾아보세요.</p>
<div id="stash">
{cards}
</div>
<div class="ov" id="ov" hidden><div class="sheet" role="dialog" aria-modal="true" aria-label="제품 보기"><button class="x" id="x">닫기 ✕</button><div id="slot"></div></div></div>
<footer class="foot">영상에 나온 번호를 누르면 그 제품이 열려요. 가격은 구매 페이지에서 확인해 주세요.<br><a href="{e(CH['url'])}" target="_blank" rel="noopener">유튜브 {e(CH['handle'])}</a> · <a href="https://bluepalpal.com/about/">운영자</a> · <a href="https://bluepalpal.com/privacy/">개인정보처리방침</a></footer>
</main>
<script>
(function(){{var q=document.getElementById('q'),arts=[].slice.call(document.querySelectorAll('article.card')),list=document.getElementById('list'),stash=document.getElementById('stash'),ov=document.getElementById('ov'),slot=document.getElementById('slot'),em=document.getElementById('empty'),rows=[];
arts.slice().reverse().forEach(function(a){{var n=a.id.slice(1),r=document.createElement('button');r.className='row';r.type='button';
 r.innerHTML='<img alt="" loading="lazy"><div><span></span><small></small></div>';r.querySelector('img').src=a.dataset.img;
 r.querySelector('span').textContent='['+n+'] '+a.dataset.hook;r.querySelector('small').textContent=a.querySelector('.nm').textContent;
 r.onclick=function(){{open(a,true)}};list.appendChild(r);rows.push([r,a])}});
function open(a,push){{slot.replaceChildren(a);ov.hidden=false;document.body.style.overflow='hidden';if(push)history.pushState(null,'','#'+a.id);ev('pick_no',{{no:+a.id.slice(1)}})}}
function shut(){{if(ov.hidden)return;ov.hidden=true;stash.appendChild(slot.firstChild);document.body.style.overflow=''}}
document.getElementById('x').onclick=function(){{history.back()}};ov.addEventListener('click',function(e){{if(e.target===ov)history.back()}});
window.addEventListener('popstate',function(){{var a=document.getElementById(location.hash.slice(1));a&&a.matches('article.card')?open(a,false):shut()}});
document.addEventListener('keydown',function(e){{if(e.key==='Escape'&&!ov.hidden)history.back()}});
var h=location.hash.replace(/^#n?/,'');if(/^\\d+$/.test(h)){{var a0=document.getElementById('n'+h);if(a0){{history.replaceState(null,'','#');history.pushState(null,'','#n'+h);open(a0,false)}}}}
q.addEventListener('input',function(){{var t=q.value.trim().toLowerCase().replace(/^#|편$|번$/g,''),n=0;
 rows.forEach(function(x){{var hit=!t||(/^\\d+$/.test(t)?x[1].id==='n'+t:x[1].dataset.q.indexOf(t)>-1);x[0].hidden=!hit;if(hit)n++}});em.style.display=n?'none':'block'}});
}})();
</script>
</body></html>'''
(HERE / "index.html").write_text(page, "utf-8")
print("index.html", len(page), "bytes ·", len(items), "items ·", sum(1 for i in items if not i.get("image")), "without image")
