"""덕템게시판 상품 목록 — items.json → index.html. 틀은 WEB_냅다담기에서 가져옴(그쪽 데이터·파일은 건드리지 않음).
가격 안 씀 · 버튼에 쇼핑몰 이름 안 씀 · 광고 0 · link 빈칸이면 버튼 대신 '링크 준비 중'.
"""
import html, json, pathlib

HERE = pathlib.Path(__file__).parent
BASE = "https://www.fundmoney8.com/deok10"  # 가칭 — 대표님 확정 전
YT = "https://www.youtube.com/channel/UCuCh8JcBbtLZIvozcRfPSaA"
items = sorted(json.loads((HERE / "items.json").read_text("utf-8"))["items"], key=lambda i: i["no"])
e = html.escape
TAG = {"same": "영상 속 제품", "alt": "비슷한 제품", "wait": "파는 곳 확인 중"}
for i in items:
    assert i["kind"] in TAG and (i["kind"] != "alt" or i["alt"]), i
    assert not i["link"] or i["link"].startswith("https://link.coupang.com/"), i  # 제휴 링크만
    assert (HERE / "img" / f"{i['no']}.jpg").exists(), i


def card(i):
    no, kind = i["no"], i["kind"]
    if kind == "alt":
        body = f'<h2>{e(i["alt"])}</h2><p class="warn"><b>영상 속 제품이 아니에요.</b><br>영상에 나온 건 {e(i["name"])}인데 국내에서 구하기 어려워 비슷한 걸 골랐어요.</p>'
    elif kind == "wait":
        body = f'<h2>{e(i["name"])}</h2><p class="warn">국내에서 살 수 있는 곳을 아직 확인하지 못했어요. 찾으면 여기에 올려 둘게요.</p>'
    else:
        body = f'<h2>{e(i["name"])}</h2>'
    if kind == "wait":
        btn = ""
    elif i["link"]:
        btn = f'<a class="btn" href="{e(i["link"])}" rel="nofollow sponsored noopener" target="_blank" onclick="ev(\'buy_click\',{{no:{no}}})">가격 보러 가기</a>'
    else:
        btn = '<button class="btn" type="button" data-soon>가격 보러 가기</button><p class="soon" role="status" hidden>링크 준비 중이에요.</p>'
    q = " ".join([str(no), i["hook"], i["name"], i.get("alt", "")]).lower()
    return f'''<article id="n{no}" data-day="{i["day"]}" data-kind="{kind}" data-q="{e(q)}" data-hook="{e(i["hook"])}" data-name="{e(i.get("alt") or i["name"])}">
<figure><img src="img/{no}.jpg" alt="{e(i["hook"])}" width="720" height="720" loading="lazy"><figcaption>{"영상에 나온 제품 · " if kind == "alt" else ""}{e(i["credit"])}</figcaption></figure>
<div class="bd"><p class="hook">{no}번 · {e(i["hook"])}</p><span class="tag {kind}">{TAG[kind]}</span>{body}{btn}</div></article>'''


CSS = """
:root{--ink:#111;--mute:#5b6070;--line:#dfe3ea;--blue:#1a56db}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:#eef2f6;color:var(--ink);font:17px/1.5 "Pretendard Variable",Pretendard,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all}
button,input{font:inherit;color:inherit}a{color:inherit}[hidden]{display:none!important}
:focus-visible{outline:3px solid var(--blue);outline-offset:2px}
.disc{margin:0;padding:8px 16px;background:#111;color:#fff;font-size:14px;text-align:center}
.wrap{max-width:600px;min-height:100vh;margin:0 auto;background:#fff;padding-bottom:40px}
.prof{display:flex;align-items:center;gap:16px;padding:20px 16px;background:var(--blue);color:#fff}
.prof img{width:76px;height:76px;border-radius:16px;border:2px solid #fff;flex:none}
.prof h1{font-size:26px;line-height:1.25;margin:0;font-weight:900}.prof p{margin:3px 0 0;font-size:16px}
.find{position:sticky;top:0;z-index:5;background:#fff;padding:12px 16px;border-bottom:2px solid var(--ink)}
.find input{width:100%;height:52px;border:2px solid var(--line);border-radius:8px;padding:0 14px;background:#fff;font-size:17px}
.row{display:flex;align-items:center;gap:14px;width:100%;min-height:100px;padding:12px 16px;background:#fff;border:0;border-bottom:1px solid var(--line);text-align:left;cursor:pointer}
.row:hover{background:#f5f8ff}.row img{width:76px;height:76px;object-fit:cover;border-radius:8px;flex:none}
.row b{display:block;font-size:18px;line-height:1.35}.row b i{font-style:normal;color:var(--blue)}
.row small{display:block;font-size:15px;color:var(--mute);margin-top:2px}
.tag{display:inline-block;font-size:14px;font-weight:700;color:var(--blue)}.tag.alt{color:#b42318}.tag.wait{color:var(--mute)}
#empty{text-align:center;color:var(--mute);padding:32px 16px;margin:0}
.ov{position:fixed;inset:0;z-index:20;background:rgba(0,0,0,.5);display:flex;align-items:flex-end;justify-content:center}
.sheet{width:100%;max-width:600px;max-height:92vh;overflow-y:auto;background:#fff;border-radius:16px 16px 0 0;animation:up .2s ease-out}
@keyframes up{from{transform:translateY(40px)}}@media(prefers-reduced-motion:reduce){.sheet{animation:none}}
.bar{position:sticky;top:0;z-index:2;display:flex;justify-content:space-between;align-items:center;background:#fff;border-bottom:2px solid var(--ink);padding-left:16px;font-weight:800;color:var(--blue)}
.bar button{min-height:52px;padding:0 18px;border:0;background:none;font-weight:800;color:var(--ink);cursor:pointer}
figure{margin:0;background:#eef2f6;text-align:center}figure img{display:block;margin:0 auto;width:min(100%,34vh);height:auto;aspect-ratio:1}
figcaption{font-size:14px;color:var(--mute);padding:6px 16px}
.bd{padding:14px 16px calc(20px + env(safe-area-inset-bottom))}.bd .hook{margin:0 0 4px;color:var(--mute);font-size:16px}
.bd h2{font-size:22px;line-height:1.3;margin:2px 0 12px}.warn{margin:0 0 14px;padding:12px 14px;background:#f4f5f7;border-radius:8px;font-size:16px}
.btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;border:0;border-radius:8px;background:var(--blue);color:#fff;font-size:18px;font-weight:800;text-decoration:none;cursor:pointer}
.soon{margin:10px 0 0;text-align:center;font-weight:700}
.foot{padding:24px 16px 0;font-size:14px;color:var(--mute);text-align:center}.foot a{display:inline-block;padding:12px 6px}
"""
JS = r"""
var $=function(i){return document.getElementById(i)},list=$('list'),stash=$('stash'),ov=$('ov'),slot=$('slot'),q=$('q'),rows=[],last;
var local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname),d=new Date(),today=new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
function ev(n,p){if(window.gtag)gtag('event',n,p)}
if(!local){window.dataLayer=[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','G-78JGV6PB8S');var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=G-78JGV6PB8S';document.head.appendChild(s)}
// 아직 공개 안 된 편은 공개일부터 보인다. 로컬 시안은 전부 보인다.
var arts=[].slice.call(stash.children).filter(function(a){return local||a.dataset.day<=today}).reverse();
arts.forEach(function(a){var n=a.id.slice(1),r=document.createElement('button');r.type='button';r.className='row';
 r.innerHTML='<img alt=""><div><b><i></i> <span></span></b><small></small></div>';r.querySelector('img').src=a.querySelector('img').getAttribute('src');
 r.querySelector('i').textContent='['+n+']';r.querySelector('b span').textContent=a.dataset.hook;r.querySelector('small').textContent=a.dataset.name;
 if(a.dataset.kind!=='same')r.querySelector('div').appendChild(a.querySelector('.tag').cloneNode(true));
 r.onclick=function(){last=r;history.pushState(null,'',location.pathname+'#'+a.id);sync()};list.appendChild(r);rows.push([r,a])});
function sync(){var a=arts.filter(function(x){return '#'+x.id===location.hash})[0];
 if(slot.firstChild)stash.appendChild(slot.firstChild);
 ov.hidden=!a;document.body.style.overflow=a?'hidden':'';$('page').inert=!!a;
 if(a){slot.appendChild(a);ov.firstChild.scrollTop=0;$('x').focus();ev('pick_no',{no:+a.id.slice(1)})}else if(last){last.focus();last=null}}
function shut(){history.back()}
$('x').onclick=shut;ov.onclick=function(v){if(v.target===ov)shut()};onpopstate=sync;
addEventListener('keydown',function(v){if(v.key==='Escape'&&!ov.hidden)shut()});
document.addEventListener('click',function(v){if(v.target.matches('[data-soon]'))v.target.nextElementSibling.hidden=false});
if(location.hash){var h=location.hash;history.replaceState(null,'',location.pathname+location.search);if(arts.some(function(a){return '#'+a.id===h})){history.pushState(null,'',location.pathname+h);sync()}}
q.oninput=function(){var t=q.value.trim().toLowerCase().replace(/^#/,'').replace(/^(\d+)\s*[편번]$/,'$1'),c=0;
 rows.forEach(function(x){var hit=!t||(/^\d+$/.test(t)?x[1].id==='n'+t:x[1].dataset.q.indexOf(t)>-1);x[0].hidden=!hit;c+=hit});$('empty').hidden=c>0};
"""
title = "덕템게시판 - 영상 번호로 제품 찾기"
desc = "덕템게시판 쇼츠에 나온 PC·모바일 특이템을 영상 번호로 찾는 곳. 제휴 링크가 포함돼 있어요."
page = f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><script type="application/ld+json">{{"@context":"https://schema.org","@type":"CollectionPage","name":"덕템게시판","url":"https://www.fundmoney8.com/deok10","inLanguage":"ko","description":"덕템게시판 쇼츠에서 본 IT·PC 제품을 영상 번호나 이름으로 찾는 페이지예요. 영상 속 제품인지 비슷한 제품인지 구분해 두었고, 파는 곳을 못 찾은 제품은 확인 중으로 표시해요."}}</script>
<meta name="description" content="덕템게시판 쇼츠에서 본 IT·PC 제품을 영상 번호나 이름으로 찾는 페이지예요. 영상 속 제품인지 비슷한 제품인지 구분해 두었고, 파는 곳을 못 찾은 제품은 확인 중으로 표시해요."><link rel="canonical" href="{BASE}">
<meta property="og:type" content="website"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{BASE}"><meta property="og:image" content="{BASE}/img/logo.png">
<script>if(!/^(localhost|127\\.0\\.0\\.1)$/.test(location.hostname))document.write('<base href="/deok10/">')</script>
<link rel="icon" href="img/logo.png">
<link rel="stylesheet" crossorigin href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>{CSS}</style></head><body>
<div id="page"><p class="disc">이 페이지에는 쿠팡 파트너스 등 제휴 링크가 있고, 구매 시 일정액의 수수료를 받아요.</p>
<main class="wrap"><header class="prof"><img src="img/logo.png" alt=""><div><h1>덕템게시판</h1><p>영상에서 본 번호로 찾으세요</p></div></header>
<div class="find"><input id="q" type="search" placeholder="번호나 이름 (예: 8, 키보드)" aria-label="번호나 제품 이름으로 찾기"></div>
<div id="list"></div><p id="empty" hidden>목록에 없어요.<br>파는 제품이 아닌 편은 번호가 빠져 있어요.</p>
<footer class="foot">가격은 구매 페이지에서 확인해 주세요.<br><a href="{YT}" target="_blank" rel="noopener">유튜브 채널</a><a href="https://bluepalpal.com/about/">운영자</a><a href="https://bluepalpal.com/privacy/">개인정보처리방침</a></footer></main></div>
<div id="stash" hidden>{"".join(card(i) for i in items)}</div>
<div class="ov" id="ov" hidden><div class="sheet" role="dialog" aria-modal="true" aria-label="제품 보기"><div class="bar">덕템게시판<button id="x" type="button">닫기 ✕</button></div><div id="slot"></div></div></div>
<script>{JS}</script></body></html>'''
(HERE / "index.html").write_text(page, "utf-8")
print("index.html", len(items), "items, link 없음", sum(not i["link"] for i in items))
