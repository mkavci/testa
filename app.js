const $ = id => document.getElementById(id);
const demo = {
  services: [["Periyodik bakım","Yağ, filtre ve genel kontrol."],["Fren servisi","Balata ve disk değişimi."],["Rot balans","Düzgün sürüş ve az aşınma."],["Oto elektrik","Akü ve arıza tespiti."]].map(([title,description])=>({title,description,icon:"🔧"})),
  products: [{name:"Fren balatası",category:"Fren",price:900,old_price:1100,stock:8,specs:"Ön takım"},{name:"60 Ah akü",category:"Elektrik",price:2800,stock:0,specs:"12V"}],
  brands: [{name:"Örnek Marka"},{name:"Deneme Parça"}],
  posts: [{title:"Kış bakımında neler kontrol edilir?",category:"Bakım",excerpt:"Akü, antifriz ve lastikler.",content:"Örnek yazı.",author:"BBS Auto",created_at:new Date()}],
  faqs: [{question:"Randevu gerekli mi?",answer:"Şart değil ama beklememek için arayabilirsiniz."}]
};
const tl = n => Number(n).toLocaleString("tr-TR") + " ₺";
const media = (x, extra="") => `<div class="media"><img src="${esc(x.image || "logo.png")}" alt="" ${x.image ? "" : 'style="object-fit:contain;padding:24px"'}><span class="tag">${esc(x.category)}</span>${extra}</div>`;
let data = {};
const view = {
  services: s => `<div class="card"><div class="body"><h3>${esc(s.icon)} ${esc(s.title)}</h3><p>${esc(s.description)}</p></div></div>`,
  products: p => `<article class="card">${media(p, p.old_price > p.price ? `<span class="off">%${Math.round(100 - p.price / p.old_price * 100)}</span>` : "")}<div class="body"><h3>${esc(p.name)}</h3><p>${esc(p.specs)}</p><p>${p.stock > 5 ? "Stokta" : p.stock > 0 ? "Son " + +p.stock + " adet" : "Tükendi"}</p></div><div class="foot"><b>${p.old_price > p.price ? `<del>${tl(p.old_price)}</del>` : ""}${tl(p.price)}</b><a class="btn" href="tel:${esc(CFG.phone.replace(/\s/g,""))}">Sor / sipariş ver</a></div></article>`,
  brands: b => `<a ${/^https?:/.test(b.url) ? `href="${esc(b.url)}" target="_blank" rel="noopener"` : ""}><div class="disc">${b.logo ? `<img src="${esc(b.logo)}" alt="">` : esc(b.name.slice(0,2))}</div>${esc(b.name)}</a>`,
  posts: (p,i) => `<article class="card">${media(p)}<div class="body"><small>${new Date(p.created_at).toLocaleString("tr-TR",{dateStyle:"long",timeStyle:"short"})}</small><h3>${esc(p.title)}</h3><p>${esc(p.excerpt)}</p></div><div class="foot"><span>${esc(p.author)}</span><button class="btn" data-post="${i}">Devamını oku</button></div></article>`,
  faqs: f => `<details name="sss"><summary>${esc(f.question)}</summary><p>${esc(f.answer)}</p></details>`
};
const draw = (t, list = data[t]) => $(t).innerHTML = list.map(view[t]).join("") || "<p>Henüz kayıt yok.</p>";
Object.keys(view).forEach(async t => {
  if (db) {
    const r = await db.from(t).select("*").order("created_at", { ascending: false });
    if (r.error) return $(t).textContent = "Yüklenemedi, sayfayı yenileyin.";
    data[t] = r.data;
  } else data[t] = demo[t];
  draw(t);
});
$("search").oninput = e => { const q = e.target.value.toLocaleLowerCase("tr"); draw("products", (data.products || []).filter(p => (p.name + " " + p.category).toLocaleLowerCase("tr").includes(q))); };
$("posts").onclick = e => { const p = data.posts[e.target.dataset.post]; if (!p) return; $("modal").innerHTML = `<h2>${esc(p.title)}</h2><p>${esc(p.content)}</p><form method="dialog"><button class="btn">Kapat</button></form>`; $("modal").showModal(); };
$("call").href = "tel:" + CFG.phone.replace(/\s/g,"");
$("contact").innerHTML = `<h2>İletişim</h2><p>${esc(CFG.phone)}<br>${esc(CFG.address)}<br>${esc(CFG.hours)}</p>`;
const setTheme = t => document.documentElement.dataset.theme = t;
try { setTheme(localStorage.theme || "light"); } catch {}
$("theme").onclick = () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; setTheme(t); try { localStorage.theme = t; } catch {} };
