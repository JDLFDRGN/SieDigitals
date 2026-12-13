const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];

// 12.12 sale: shows only inside the promo period, Philippine time
const sale=$(".sale"),FROM=Date.parse(sale.dataset.from),UNTIL=Date.parse(sale.dataset.until);
const saleOn=()=>Date.now()>=FROM&&Date.now()<=UNTIL;
let redraw=()=>{},wasOn=null;
function saleTick(){const on=saleOn();sale.hidden=!on;document.body.classList.toggle("onsale",on);
  if(on){const m=Math.max(1,Math.ceil((UNTIL-Date.now())/60000)),h=Math.floor(m/60);sale.querySelector("[data-left]").textContent=(h>=24?Math.floor(h/24)+"d "+h%24+"h":h+"h "+m%60+"m")}
  if(wasOn!==on){wasOn=on;redraw()}}
saleTick();setInterval(saleTick,15000);

$(".burger").onclick=e=>{const o=$("#nav").classList.toggle("open");e.currentTarget.setAttribute("aria-expanded",o)};
function tick(){const t=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Manila",hour:"2-digit",minute:"2-digit"}).format(new Date());$$("[data-clock]").forEach(e=>e.textContent=t)}
tick();setInterval(tick,30000);

// reading progress
function scrolled(){const h=document.documentElement;$("#progress").style.width=100*h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight)+"%"}
addEventListener("scroll",scrolled,{passive:true});scrolled();

function copy(area,btn){const label=btn.textContent,done=t=>{btn.textContent=t;setTimeout(()=>btn.textContent=label,2000)};
  const fallback=()=>{area.hidden=false;area.select();done(document.execCommand("copy")?"Copied":"Selected, press copy")};
  navigator.clipboard?navigator.clipboard.writeText(area.value).then(()=>done("Copied"),fallback):fallback();}

// featured work: pick a title to preview it
document.addEventListener("click",e=>{const b=e.target.closest(".index button");if(!b)return;$$(".index button").forEach(x=>x.classList.toggle("on",x===b));
  const d=b.dataset;$("#fimg").src=d.img;$("#fimg").alt=d.title;$("#ftitle").textContent=d.title;$("#ftext").textContent=d.text;$("#fkind").textContent=d.kind});

// filter chips
document.addEventListener("click",e=>{const b=e.target.closest(".chips button");if(!b)return;const g=b.parentElement;[...g.children].forEach(x=>x.classList.toggle("on",x===b));
  g.parentElement.querySelectorAll("[data-cat]").forEach(el=>el.hidden=b.dataset.filter!=="all"&&el.dataset.cat!==b.dataset.filter)});

// open the price row a link points to
function openHash(){const t=location.hash&&document.getElementById(location.hash.slice(1));if(t&&t.tagName==="DETAILS"){t.open=true;t.scrollIntoView()}}
addEventListener("hashchange",openHash);openHash();
(window.sieReady||Promise.resolve()).then(openHash);

const box=$("#box");
if(box){let i=0,list=[];
  const show=n=>{i=(n+list.length)%list.length;const t=list[i];box.querySelector("img").src=t.dataset.full;box.querySelector("img").alt=t.dataset.cap;box.querySelector("p").textContent=t.dataset.cap};
  document.addEventListener("click",e=>{const t=e.target.closest(".tile");if(!t)return;list=$$(".tile").filter(x=>!x.hidden);show(list.indexOf(t));box.showModal()});
  $("[data-prev]").onclick=()=>show(i-1);$("[data-next]").onclick=()=>show(i+1);$("[data-close]").onclick=()=>box.close();
  box.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")show(i-1);if(e.key==="ArrowRight")show(i+1)});
}

if($("#tplcopy"))$("#tplcopy").onclick=e=>{const a=$("#tplsrc");a.value=$("#tpl").textContent;copy(a,e.currentTarget)};

// order form: the list of services is remembered between visits
if($("#slip"))(window.sieReady||Promise.resolve()).then(()=>{
  let order=[];
  try{const saved=JSON.parse(localStorage.getItem("sie-order"));if(Array.isArray(saved))order=saved.filter(o=>o&&"lo" in o)}catch(e){}
  const draw=()=>{
    try{localStorage.setItem("sie-order",JSON.stringify(order))}catch(e){}
    const s=$("#slip");s.textContent="";
    let lo=0,hi=0,offLo=0,offHi=0,ask=false;const promo=saleOn();
    order.forEach((o,n)=>{const li=document.createElement("li"),sp=document.createElement("span"),q=document.createElement("input"),x=document.createElement("button");
      sp.textContent=o.name;q.type="number";q.min=1;q.value=o.q;q.setAttribute("aria-label","Quantity of "+o.name);
      q.onchange=()=>{o.q=Math.max(1,parseInt(q.value)||1);draw()};
      x.type="button";x.textContent="×";x.setAttribute("aria-label","Remove "+o.name);x.onclick=()=>{order.splice(n,1);draw()};
      li.append(sp,q,x);s.append(li);
      if(o.lo===""){ask=true;return}
      const top=o.hi===""?o.lo:o.hi;if(o.hi==="")ask=true;
      lo+=o.lo*o.q;hi+=top*o.q;
      if(promo){offLo+=o.lo*o.q*.12;offHi+=top*o.q*(top===o.lo?.12:.15)}});
    if(!order.length){s.innerHTML="<li>Nothing yet. Tap a price to add it.</li>";$("#total").textContent="";$("#msg").value="";return}
    const peso=v=>{const r=Math.round(v*100)/100;return "₱"+r.toLocaleString("en-PH",{minimumFractionDigits:r%1?2:0,maximumFractionDigits:2})};
    const rng=(a,b)=>a===b?peso(a):peso(a)+"–"+peso(b).slice(1);
    const est=(hi?"Estimate: "+rng(lo-offLo,hi-offHi)+(offHi?" (12.12 sale, you save "+rng(offLo,offHi)+")":"")+(ask?", plus items to be quoted":""):"Estimate: to be quoted");
    $("#total").textContent=est;
    $("#msg").value=["Hi Sie Digitals! I'd like to order:",...order.map(o=>"- "+o.q+" x "+o.name),est,
      "Name: "+$("#on").value,"Contact: "+$("#oc").value,"Deadline: "+$("#od").value,"Details: "+$("#ot").value].join("\n");
  };
  redraw=draw;
  const tab=id=>{$$("[data-tab]").forEach(b=>b.classList.toggle("on",b.dataset.tab===id));$$("[data-panel]").forEach(p=>p.hidden=p.dataset.panel!==id)};
  $$("[data-tab]").forEach(b=>b.onclick=()=>tab(b.dataset.tab));
  $$("[data-lo]").forEach(b=>b.onclick=()=>{const d=b.dataset,x=order.find(o=>o.name===d.name);x?x.q++:order.push({name:d.name,lo:d.lo===""?"":+d.lo,hi:d.hi===""?"":+d.hi,q:1});draw()});
  ["#on","#oc","#od","#ot"].forEach(id=>$(id).addEventListener("input",draw));
  $("#copy").onclick=e=>{if($("#msg").value)copy($("#msg"),e.currentTarget)};
  $("#clear").onclick=()=>{order=[];draw()};
  // send the order to the owner's email through /api/order
  $("#send").onclick=async e=>{
    const btn=e.currentTarget,st=$("#sent");st.textContent="";
    if(!order.length){st.textContent="Tap a price to add a service first.";return}
    if(!$("#on").value.trim()||!$("#oc").value.trim()){st.textContent="Please fill in your name and how we can reach you.";return}
    btn.disabled=true;btn.textContent="Sending...";
    try{
      const r=await fetch("/api/order",{method:"POST",headers:{"Content-Type":"application/json","X-Requested-With":"sie-order"},
        body:JSON.stringify({name:$("#on").value,contact:$("#oc").value,deadline:$("#od").value,details:$("#ot").value,website:$("#oh").value,
          items:order.map(o=>({name:o.name,q:o.q}))})});
      const j=await r.json().catch(()=>({}));
      if(!r.ok)throw new Error(j.error||"We couldn't send your order. Please use Copy message instead.");
      order=[];$("#od").value="";$("#ot").value="";draw();
      st.textContent="Order sent! We'll message you soon.";
    }catch(err){st.textContent=err.message}
    finally{btn.disabled=false;btn.textContent="Send order"}
  };
  // arriving from "Order" on the price sheet: show that category and point to the service
  const want=new URLSearchParams(location.search).get("item");
  const hit=want&&$$("[data-item]").find(b=>b.dataset.item===want);
  if(hit){tab(hit.closest("[data-panel]").dataset.panel);hit.closest("li").classList.add("hit");hit.focus({preventScroll:true});hit.scrollIntoView({block:"center"})}
  draw();
});

// gentle entrance: only things that start below the screen are hidden first
if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion:reduce)").matches){
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.remove("wait");io.unobserve(e.target)}}),{rootMargin:"0px 0px -40px"});
  $$(".sh,.fix a,.hto li,.hto-note,.notes blockquote,.tile,.row,.quad>div,.timeline li,.kit>div,.ebook").forEach((el,n)=>{
    if(el.getBoundingClientRect().top>innerHeight){el.classList.add("wait");el.style.transitionDelay=(n%4)*70+"ms";io.observe(el);
      el.addEventListener("transitionend",()=>el.style.transitionDelay="",{once:true})}});
}