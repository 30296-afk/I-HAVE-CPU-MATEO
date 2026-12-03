const P=[
["CPU-001","Intel Core i5-14400F","ซีพียู",6290,18],["CPU-002","AMD Ryzen 7 7800X3D","ซีพียู",15900,6],
["GPU-001","NVIDIA RTX 4060 8GB","การ์ดจอ",11900,9],["GPU-002","NVIDIA RTX 4070 Super 12GB","การ์ดจอ",24900,3],
["MB-001","ASUS PRIME B760M-K","เมนบอร์ด",3790,12],["MB-002","MSI MAG B650 Tomahawk","เมนบอร์ด",7990,7],
["RAM-001","Kingston Fury 16GB DDR5 5600","แรม",1890,40],["RAM-002","Corsair Vengeance 32GB DDR5","แรม",3490,2],
["SSD-001","Samsung 990 EVO 1TB NVMe"," SSD",3290,25],["SSD-002","WD Blue SN580 500GB","SSD",1390,30],
["NB-001","ASUS Vivobook 15 i5/16/512","โน้ตบุ๊ก",18990,5],["NB-002","Lenovo LOQ 15 RTX 4050","โน้ตบุ๊ก",32990,0],
["MON-001","LG UltraGear 27\" 165Hz","จอภาพ",6490,8],["MON-002","Dell P2423D 24\" QHD","จอภาพ",7290,10],
["PER-001","Logitech MX Keys S","อุปกรณ์เสริม",3790,14],["PER-002","Razer DeathAdder V3","อุปกรณ์เสริม",2190,20]
].map(([id,name,cat,price,stock])=>({id,name,cat,price,stock}));
const PAYS=["เงินสด","บัตรเครดิต","โอน / QR","ผ่อน 0%"];
let S={v:"sell",q:"",cat:"ทั้งหมด",cart:{},dt:"baht",dv:0,pay:"เงินสด",cash:"",cust:"",sales:[],held:null,seq:1};
try{const s=JSON.parse(localStorage.getItem("pos1")||"null");if(s){S.sales=s.sales||[];S.seq=s.seq||1;(s.stock||[]).forEach(x=>{const p=P.find(p=>p.id===x[0]);if(p)p.stock=x[1]})}}catch(e){}
const save=()=>{try{localStorage.setItem("pos1",JSON.stringify({sales:S.sales,seq:S.seq,stock:P.map(p=>[p.id,p.stock])}))}catch(e){}};
const $=s=>document.querySelector(s),fmt=n=>"฿"+n.toLocaleString("th-TH",{minimumFractionDigits:0,maximumFractionDigits:2});
const toast=m=>{const t=$("#toast");t.textContent=m;t.classList.add("on");clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove("on"),1800)};
const items=()=>Object.entries(S.cart).map(([id,q])=>({p:P.find(p=>p.id===id),q}));
function totals(){const sub=items().reduce((a,i)=>a+i.p.price*i.q,0);let d=S.dt==="pct"?sub*Math.min(+S.dv||0,100)/100:Math.min(+S.dv||0,sub);d=Math.max(0,d);const tot=sub-d;return{sub,d,tot,vat:tot*7/107}}
function add(id){const p=P.find(p=>p.id===id),c=S.cart[id]||0;if(c+1>p.stock){toast("สต็อกไม่พอ: "+p.name);return}S.cart[id]=c+1;render()}
function chg(id,n){const p=P.find(p=>p.id===id),q=(S.cart[id]||0)+n;if(q<=0)delete S.cart[id];else if(q>p.stock){toast("สต็อกไม่พอ");return}else S.cart[id]=q;render()}
function checkout(){const t=totals(),it=items();if(!it.length)return;const cash=+S.cash||0;if(S.pay==="เงินสด"&&cash<t.tot){toast("รับเงินไม่พอ");return}
 const sale={no:"INV-"+String(S.seq++).padStart(5,"0"),time:new Date().toISOString(),cust:S.cust,pay:S.pay,cash:S.pay==="เงินสด"?cash:t.tot,...t,lines:it.map(i=>({id:i.p.id,name:i.p.name,price:i.p.price,q:i.q}))};
 it.forEach(i=>i.p.stock-=i.q);S.sales.unshift(sale);S.cart={};S.dv=0;S.cash="";S.cust="";save();render();receipt(sale)}
function receipt(s){const d=$("#dlg");d.innerHTML=`<div class="rc"><b>CompStation</b><div class="mute">ใบเสร็จรับเงิน / ใบกำกับภาษีอย่างย่อ</div><div>${s.no} · ${new Date(s.time).toLocaleString("th-TH")}</div>${s.cust?`<div>ลูกค้า: ${s.cust.replace(/[<&]/g,"")}</div>`:""}<hr>${s.lines.map(l=>`<div>${l.name}</div><div class="row"><span>${l.q} × ${fmt(l.price)}</span><span>${fmt(l.q*l.price)}</span></div>`).join("")}<hr><div class="row"><span>รวม</span><span>${fmt(s.sub)}</span></div><div class="row"><span>ส่วนลด</span><span>-${fmt(s.d)}</span></div><div class="row"><b>สุทธิ</b><b>${fmt(s.tot)}</b></div><div class="row mute"><span>VAT 7% (รวมในราคา)</span><span>${fmt(s.vat)}</span></div><div class="row"><span>ชำระ: ${s.pay}</span><span>${fmt(s.cash)}</span></div>${s.pay==="เงินสด"?`<div class="row"><span>เงินทอน</span><span>${fmt(s.cash-s.tot)}</span></div>`:""}<hr><div style="text-align:center">ขอบคุณที่ใช้บริการ · รับประกันตามเงื่อนไขสินค้า</div></div><div class="sec"><button onclick="window.print()">พิมพ์ใบเสร็จ</button><button onclick="$('#dlg').close()">ปิด</button></div>`;d.showModal()}
function sellView(){const cats=["ทั้งหมด",...new Set(P.map(p=>p.cat))],q=S.q.toLowerCase();
 const list=P.filter(p=>(S.cat==="ทั้งหมด"||p.cat===S.cat)&&(p.name+p.id).toLowerCase().includes(q));
 const t=totals(),it=items(),ch=(+S.cash||0)-t.tot;
 return`<div class="sell"><section class="panel"><div class="bar"><input type="search" id="q" placeholder="ค้นหาชื่อสินค้า หรือสแกน/พิมพ์รหัส SKU แล้วกด Enter" value="${S.q.replace(/"/g,"")}" autofocus></div>
 <div class="chips">${cats.map(c=>`<button class="chip" data-cat="${c}" aria-pressed="${S.cat===c}">${c}</button>`).join("")}</div>
 <div class="grid">${list.map(p=>`<button class="card" data-add="${p.id}" ${p.stock<1?"disabled":""}><span class="sku">${p.id} · ${p.cat}</span><b>${p.name}</b><span class="stk ${p.stock<1?"out":p.stock<=5?"low":""}">${p.stock<1?"สินค้าหมด":p.stock<=5?"เหลือน้อย "+p.stock+" ชิ้น":"คงเหลือ "+p.stock}</span><span class="price">${fmt(p.price)}</span></button>`).join("")||'<div class="empty">ไม่พบสินค้า ลองเปลี่ยนคำค้นหรือหมวดหมู่</div>'}</div></section>
 <aside class="panel cart"><b>ตะกร้าสินค้า</b><div class="f"><input id="cust" placeholder="ชื่อ / เบอร์สมาชิก (ไม่บังคับ)" value="${S.cust.replace(/"/g,"")}"></div>
 <div class="lines">${it.length?it.map(({p,q})=>`<div class="line"><div><b>${p.name}</b><div class="mute">${fmt(p.price)} / ชิ้น</div></div><b>${fmt(p.price*q)}</b><div class="qty"><button data-m="${p.id}" aria-label="ลด">−</button><span>${q}</span><button data-p="${p.id}" aria-label="เพิ่ม">+</button></div><button class="rm" data-rm="${p.id}">นำออก</button></div>`).join(""):'<div class="empty">เลือกสินค้าด้านซ้ายเพื่อเริ่มบิลใหม่</div>'}</div>
 <div class="row"><span>รวมก่อนลด</span><span>${fmt(t.sub)}</span></div>
 <div class="f"><select id="dt"><option value="baht" ${S.dt==="baht"?"selected":""}>ส่วนลด ฿</option><option value="pct" ${S.dt==="pct"?"selected":""}>ส่วนลด %</option></select><input id="dv" type="number" min="0" value="${S.dv||""}" placeholder="0"></div>
 <div class="row mute"><span>VAT 7% (รวมในราคา)</span><span>${fmt(t.vat)}</span></div>
 <div class="row total"><span>ยอดสุทธิ</span><span>${fmt(t.tot)}</span></div>
 <div class="pay">${PAYS.map(m=>`<button data-pay="${m}" aria-pressed="${S.pay===m}">${m}</button>`).join("")}</div>
 ${S.pay==="เงินสด"?`<div class="f"><input id="cash" type="number" min="0" placeholder="รับเงินมา" value="${S.cash}"><button class="chip" data-exact>พอดี</button></div><div class="row"><span>เงินทอน</span><b style="color:${ch<0?"var(--bad)":"var(--ok)"}">${it.length&&S.cash!==""?fmt(Math.max(ch,0)):"-"}</b></div>`:""}
 <button class="cta" id="co" ${it.length?"":"disabled"}>ชำระเงิน ${it.length?fmt(t.tot):""}</button>
 <div class="sec"><button id="hold">${S.held?"เรียกบิลที่พัก":"พักบิล"}</button><button id="clr">ล้างตะกร้า</button></div></aside></div>`}
function histView(){const s=S.sales,sum=s.reduce((a,x)=>a+x.tot,0),by=PAYS.map(m=>[m,s.filter(x=>x.pay===m).reduce((a,x)=>a+x.tot,0)]);
 return`<div class="kpis"><div class="kpi">ยอดขายรวม<b>${fmt(sum)}</b></div><div class="kpi">จำนวนบิล<b>${s.length}</b></div><div class="kpi">ภาษีมูลค่าเพิ่ม<b>${fmt(s.reduce((a,x)=>a+x.vat,0))}</b></div>${by.map(([m,v])=>`<div class="kpi">${m}<b>${fmt(v)}</b></div>`).join("")}</div>
 <div class="panel wrap">${s.length?`<table><tr><th>เลขที่บิล</th><th>เวลา</th><th>ลูกค้า</th><th>ชำระโดย</th><th class="n">ยอดสุทธิ</th><th></th></tr>${s.map((x,i)=>`<tr><td>${x.no}</td><td>${new Date(x.time).toLocaleString("th-TH")}</td><td>${(x.cust||"-").replace(/[<&]/g,"")}</td><td>${x.pay}</td><td class="n">${fmt(x.tot)}</td><td><button class="chip" data-rc="${i}">ดูใบเสร็จ</button></td></tr>`).join("")}</table>`:'<div class="empty">ยังไม่มีรายการขาย เริ่มขายที่แท็บ “ขายสินค้า”</div>'}</div>`}
function stockView(){const val=P.reduce((a,p)=>a+p.stock*p.price,0);
 return`<div class="kpis"><div class="kpi">มูลค่าสต็อก (ราคาขาย)<b>${fmt(val)}</b></div><div class="kpi">สินค้าเหลือน้อย<b>${P.filter(p=>p.stock>0&&p.stock<=5).length}</b></div><div class="kpi">สินค้าหมด<b>${P.filter(p=>!p.stock).length}</b></div></div>
 <div class="panel wrap"><table><tr><th>SKU</th><th>สินค้า</th><th>หมวด</th><th class="n">ราคา</th><th class="n">คงเหลือ</th><th></th></tr>${P.map(p=>`<tr><td>${p.id}</td><td>${p.name}</td><td>${p.cat}</td><td class="n">${fmt(p.price)}</td><td class="n"><span class="stk ${p.stock<1?"out":p.stock<=5?"low":""}">${p.stock}</span></td><td><button class="chip" data-re="${p.id}">รับเข้า +10</button></td></tr>`).join("")}</table></div>`}
function render(){const a=$("#app"),fq=document.activeElement&&document.activeElement.id,pos=document.activeElement&&document.activeElement.selectionStart;
 a.innerHTML=S.v==="sell"?sellView():S.v==="hist"?histView():stockView();
 document.querySelectorAll("nav button").forEach(b=>b.setAttribute("aria-selected",b.dataset.v===S.v));
 if(fq&&$("#"+fq)){const e=$("#"+fq);e.focus();try{e.setSelectionRange(pos,pos)}catch(x){}}}
document.addEventListener("click",e=>{const t=e.target.closest("button");if(!t)return;const d=t.dataset;
 if(d.v){S.v=d.v;render()}else if(d.cat){S.cat=d.cat;render()}else if(d.add)add(d.add);else if(d.p)chg(d.p,1);else if(d.m)chg(d.m,-1);
 else if(d.rm){delete S.cart[d.rm];render()}else if(d.pay){S.pay=d.pay;render()}else if(d.exact!==undefined){S.cash=Math.ceil(totals().tot);render()}
 else if(d.rc)receipt(S.sales[+d.rc]);else if(d.re){P.find(p=>p.id===d.re).stock+=10;save();render();toast("รับสินค้าเข้าสต็อกแล้ว")}
 else if(t.id==="co")checkout();else if(t.id==="clr"){S.cart={};render()}
 else if(t.id==="hold"){if(S.held){S.cart=S.held;S.held=null}else if(Object.keys(S.cart).length){S.held=S.cart;S.cart={};toast("พักบิลแล้ว")}render()}});
document.addEventListener("input",e=>{const t=e.target;if(t.id==="q"){S.q=t.value;render()}else if(t.id==="dv"){S.dv=t.value;render()}else if(t.id==="cash"){S.cash=t.value;render()}else if(t.id==="cust")S.cust=t.value});
document.addEventListener("change",e=>{if(e.target.id==="dt"){S.dt=e.target.value;render()}});
document.addEventListener("keydown",e=>{if(e.key==="Enter"&&e.target.id==="q"){const p=P.find(p=>p.id.toLowerCase()===S.q.trim().toLowerCase());if(p){add(p.id);S.q="";render()}}});
render();
