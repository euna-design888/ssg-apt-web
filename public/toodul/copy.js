document.addEventListener("click",async function(e){
  var b=e.target.closest("button[data-copy]");if(!b)return;
  var el=document.getElementById(b.dataset.copy),old=b.dataset.label||(b.dataset.label=b.textContent),ok=true;
  try{await navigator.clipboard.writeText(el.textContent.trim())}
  catch(_){ // 앱 안 브라우저 등 복사가 막힌 곳: 글자를 골라 주고 직접 복사하게
    var r=document.createRange();r.selectNodeContents(el);var s=getSelection();s.removeAllRanges();s.addRange(r);
    try{ok=document.execCommand("copy")}catch(_){ok=false}}
  b.textContent=ok?(b.dataset.done||"복사했어요"):"길게 눌러 복사";b.setAttribute("aria-live","polite");
  if(ok&&window.gtag)gtag("event","prompt_copy",{item:b.dataset.copy});
  setTimeout(function(){b.textContent=old},2500);
});
document.addEventListener("click",function(e){ // 영상: 누를 때만 유튜브를 불러옴, 스크립트가 막히면 유튜브로 이동
  var v=e.target.closest("a[data-yt]");if(!v||e.ctrlKey||e.metaKey||e.shiftKey)return;
  e.preventDefault();
  var d=document.createElement("div"),f=document.createElement("iframe");d.className="video";
  f.src="https://www.youtube-nocookie.com/embed/"+v.dataset.yt+"?autoplay=1&rel=0&playsinline=1";
  f.title="영상";f.allow="autoplay; encrypted-media; picture-in-picture; fullscreen";f.allowFullscreen=true;
  f.referrerPolicy="strict-origin-when-cross-origin";
  d.appendChild(f);v.replaceWith(d);f.focus();
});
document.querySelectorAll("[data-until]").forEach(function(e){if(Date.now()>=Date.parse(e.dataset.until))e.remove()});
