// Troque pelo número real: 55 + DDD + número (somente dígitos)
var WHATSAPP_NUMBER = "5573991113429";
var msg = encodeURIComponent("Olá! Vi o site da Falcão Arquitetura e gostaria de conversar sobre um projeto.");
document.querySelectorAll("[data-wa]").forEach(function(a){
  a.href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + msg;
  a.target = "_blank"; a.rel = "noopener";
});
(function(){
var all=[].slice.call(document.querySelectorAll(".shot")),shots=[],ring=document.getElementById("ring"),stage=document.getElementById("ringStage"),grid=document.getElementById("grid"),hint=document.getElementById("hint");
var n=0,cards=[],R=0,a=0,drag=false,sx=0,sa=0,moved=false,down=null,hover=false,hc=null;
var reduce=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function build(k){shots=all.filter(function(x){return x.dataset.set===k});n=shots.length;ring.innerHTML="";cards=[];hc=null;all.forEach(function(x){x.style.display=x.dataset.set===k?"":"none"});shots.forEach(function(sh){var c=document.createElement("div");c.className="card3d";var i=document.createElement("img"),o=sh.querySelector("img");i.src=o.src;i.alt=o.alt;i.draggable=false;var cf=document.createElement("div");cf.className="cf";var ci=document.createElement("div");ci.className="ci";ci.appendChild(i);var nb=document.createElement("span");nb.className="num";var nt=document.createElement("span");nt.className="nt";nt.textContent=("0"+(cards.length+1)).slice(-2);nb.appendChild(nt);ci.appendChild(nb);cf.appendChild(ci);c.appendChild(cf);c._s=sh;ring.appendChild(c);cards.push(c)});layout()}
function layout(){if(!cards[0])return;var w=cards[0].offsetWidth;if(!w)return;R=Math.round((w/2)/Math.tan(Math.PI/n)*1.14);cards.forEach(function(c,k){c._k=k;c._w=w;setT(c,c===hc)})}
function setT(c,h){var i=c.querySelector("img"),asp=(i&&i.naturalWidth&&i.naturalHeight)?i.naturalWidth/i.naturalHeight:1;if(h){var H=c._w*1.69,W=Math.min(H*asp,c._w*3.2);H=W/asp;c.style.width=W+"px";c.style.height=H+"px";c.style.margin=(-H/2)+"px 0 0 "+(-W/2)+"px"}else{c.style.width="";c.style.height="";c.style.margin=""}c.style.transform="rotateY("+(c._k*360/n)+"deg) translateZ("+(R+(h?80:0))+"px)";c.style.filter=h?"drop-shadow(0 0 14px rgba(61,123,255,1)) drop-shadow(0 18px 30px rgba(0,0,0,.6))":""}
function draw(){ring.style.transform="translateZ(-"+R+"px) rotateY("+a+"deg)"}
function tick(){if(!drag&&!reduce&&stage.offsetWidth)a-=0.06;draw();requestAnimationFrame(tick)}
stage.addEventListener("pointerdown",function(e){drag=true;moved=false;sx=e.clientX;sa=a;down=e.target});
window.addEventListener("pointermove",function(e){if(!drag)return;var d=e.clientX-sx;if(Math.abs(d)>5)moved=true;a=sa+d*0.3});
window.addEventListener("pointerup",function(){if(!drag)return;drag=false;if(!moved&&down){var c=down.closest&&down.closest(".card3d");if(c)c._s.click()}});
stage.addEventListener("mouseover",function(e){var c=e.target.closest&&e.target.closest(".card3d");if(c===hc)return;if(hc)setT(hc,false);hc=c||null;if(hc)setT(hc,true)});
stage.addEventListener("mouseleave",function(){if(hc){setT(hc,false);hc=null}});
stage.addEventListener("mouseenter",function(){hover=true});stage.addEventListener("mouseleave",function(){hover=false});
document.querySelectorAll(".tabs button").forEach(function(b){b.addEventListener("click",function(){var g=b.dataset.view==="grid";stage.hidden=g;hint.hidden=g;grid.hidden=!g;document.querySelectorAll(".tabs button").forEach(function(x){x.setAttribute("aria-pressed",x===b?"true":"false")});if(!g)layout()})});
var order=["projetos","obras","desenhos"],lbl={projetos:"Projetos",obras:"Obras",desenhos:"Desenhos"},sets=order.filter(function(k){return all.some(function(x){return x.dataset.set===k})}),stb=document.getElementById("setTabs");
if(stb&&sets.length>1){sets.forEach(function(k,i){var b=document.createElement("button");b.type="button";b.textContent=lbl[k];b.setAttribute("aria-pressed",i===0?"true":"false");b.addEventListener("click",function(){a=0;build(k);[].forEach.call(stb.children,function(y){y.setAttribute("aria-pressed",y===b?"true":"false")})});stb.appendChild(b)})}
window.addEventListener("resize",layout);build(sets[0]||"projetos");tick();
})();
(function(){
var im=[].slice.call(document.querySelectorAll("#bgfx img")),n=im.length,t=false,cx=null,tx=0;
function upd(){t=false;var h=document.documentElement.scrollHeight-window.innerHeight,p=h>0?Math.min(1,Math.max(0,window.scrollY/h)):0;tx=p*(n-1);if(cx===null)cx=tx;
im.forEach(function(e,i){e.style.opacity=((tx<0.5?0:1)===i)?"1":"0"})}
window.addEventListener("scroll",function(){if(!t){t=true;requestAnimationFrame(upd)}clearTimeout(window._bw);window._bw=setTimeout(function(){tx=Math.round(tx)},200)},{passive:true});
window.addEventListener("resize",upd);upd();(function lp(){im.forEach(function(e,i){e.style.opacity=((tx<0.5?0:1)===i)?"1":"0"});requestAnimationFrame(lp)})();
})();
(function(){var rm=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var secs=[].slice.call(document.querySelectorAll("section[id]")),links=[].slice.call(document.querySelectorAll("nav a"));
if("IntersectionObserver" in window){
if(!rm){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var t=e.target;t.classList.add("in");io.unobserve(t);setTimeout(function(){t.style.removeProperty("--d")},1300)}})},{threshold:.12});
document.querySelectorAll(".card,.step,.contact,.eyebrow,section h2").forEach(function(el,i){el.classList.add("rv");el.style.setProperty("--d",(i%4)*70+"ms");io.observe(el)})}
var so=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){links.forEach(function(l){l.classList.toggle("on",l.getAttribute("href")==="#"+e.target.id)})}})},{rootMargin:"-45% 0px -50% 0px"});
secs.forEach(function(s){so.observe(s)})}
})();
(function(){
var st=document.getElementById("cineStage"),sec=document.getElementById("cinema");if(!st||!sec)return;
var src=[].slice.call(document.querySelectorAll(".shot")).map(function(s){return{src:s.querySelector("img").src,cap:s.dataset.cap}});
for(var i=src.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),x=src[i];src[i]=src[j];src[j]=x}
var n=src.length,D=7000,cur=-1,timer=null,playing=true,vis=false,slides=[];
var cap=document.getElementById("cineCap"),bar=document.getElementById("cineBar"),pb=document.getElementById("cPlay");
src.forEach(function(o){var d=document.createElement("div");d.className="cs";d.style.setProperty("--tx",(Math.random()*4-2).toFixed(1)+"%");d.style.setProperty("--ty",(Math.random()*3-1.5).toFixed(1)+"%");d.style.setProperty("--o",(30+Math.random()*40).toFixed(0)+"% "+(30+Math.random()*40).toFixed(0)+"%");var im=document.createElement("img");im.src=o.src;im.alt="";d.appendChild(im);st.appendChild(d);slides.push(d)});
function show(k){var old=cur;cur=(k+n)%n;if(old>=0&&old!==cur){var o=slides[old];o.classList.remove("on");o.classList.add("out");setTimeout(function(){o.classList.remove("out")},1400)}
slides[cur].classList.remove("out");slides[cur].classList.add("on");cap.textContent=src[cur].cap;
bar.style.animation="none";void bar.offsetWidth;bar.style.animation="cbar "+D+"ms linear forwards";bar.style.animationPlayState=playing?"running":"paused";
clearTimeout(timer);if(playing&&vis)timer=setTimeout(function(){show(cur+1)},D)}
document.getElementById("cPrev").addEventListener("click",function(){show(cur-1)});
document.getElementById("cNext").addEventListener("click",function(){show(cur+1)});
pb.addEventListener("click",function(){playing=!playing;pb.textContent=playing?"Pausar":"Reproduzir";if(playing){show(cur)}else{clearTimeout(timer);bar.style.animationPlayState="paused"}});
var fb=document.getElementById("cFull");
if(!document.fullscreenEnabled){fb.style.display="none"}else{fb.addEventListener("click",function(){try{if(document.fullscreenElement){document.exitFullscreen()}else{sec.requestFullscreen()}}catch(e){}})}
if("IntersectionObserver" in window){new IntersectionObserver(function(es){es.forEach(function(e){vis=e.isIntersecting;if(vis){if(playing||cur<0){show(Math.max(cur,0))}}else{clearTimeout(timer)}})},{threshold:.25}).observe(sec)}else{vis=true;show(0)}
})();
(function(){var sec=document.getElementById("projetos"),st=document.getElementById("ringStage");if(!sec||!st)return;
function al(){var o=st.getBoundingClientRect().top-sec.getBoundingClientRect().top;sec.style.setProperty("--gy",(((o%120)+120)%120)+"px")}
al();window.addEventListener("resize",al);window.addEventListener("load",al);if(window.ResizeObserver){new ResizeObserver(al).observe(sec)}})();
var lb=document.getElementById("lb");
var lbS=[].slice.call(document.querySelectorAll(".shot")),lbI=0;function lbShow(k){lbI=(k+lbS.length)%lbS.length;var f=lbS[lbI];lb.querySelector("img").src=f.querySelector("img").src;lb.querySelector("p").textContent=f.dataset.cap+"  ·  "+("0"+(lbI+1)).slice(-2)+" / "+lbS.length}
[].slice.call(document.querySelectorAll(".shot")).forEach(function(f){f.addEventListener("click",function(){lbS=[].slice.call(document.querySelectorAll(".shot")).filter(function(x){return x.dataset.set===f.dataset.set});lbShow(lbS.indexOf(f));lb.classList.add("on")})});
lb.querySelector(".prev").addEventListener("click",function(e){e.stopPropagation();lbShow(lbI-1)});
lb.querySelector(".next").addEventListener("click",function(e){e.stopPropagation();lbShow(lbI+1)});
lb.addEventListener("click",function(){lb.classList.remove("on")});
document.addEventListener("keydown",function(e){if(!lb.classList.contains("on"))return;if(e.key==="Escape")lb.classList.remove("on");else if(e.key==="ArrowRight")lbShow(lbI+1);else if(e.key==="ArrowLeft")lbShow(lbI-1)});
document.getElementById("ano").textContent = new Date().getFullYear();
