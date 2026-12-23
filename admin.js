const $ = id => document.getElementById(id);
// [başlık, {sütun: [etiket, tip]}]
const T = {
  products: ["Ürünler", {name:["Ürün adı"],category:["Kategori"],price:["Fiyat","number"],old_price:["Eski fiyat (indirim yoksa boş)","number"],stock:["Stok","number"],specs:["Özellikler"],image:["Görsel","file"]}],
  services: ["Hizmetler", {title:["Başlık"],description:["Açıklama","area"],icon:["Simge (emoji)"]}],
  posts: ["Blog", {title:["Başlık"],category:["Kategori"],excerpt:["Özet","area"],content:["Yazı","area"],author:["Paylaşan (herkese görünür)"],image:["Görsel","file"]}],
  brands: ["Markalar", {name:["Marka adı"],url:["Web adresi"],logo:["Logo","file"]}],
  faqs: ["Sorular", {question:["Soru"],answer:["Cevap","area"]}]
};
let tab = "products", rows = [], editing = null;
const say = t => $("msg").textContent = t;

async function load() {
  const { data, error } = await db.from(tab).select("*").order("created_at", { ascending: false });
  if (error) return say("Liste alınamadı: " + error.message);
  rows = data; edit(null);
  $("list").innerHTML = rows.map((r,i) => `<div class="row"><span>${esc(r.name || r.title || r.question)}</span><span><button class="btn ghost" data-e="${i}">Düzenle</button> <button class="btn" data-d="${i}">Sil</button></span></div>`).join("") || "<p>Henüz kayıt yok.</p>";
}
function edit(row) {
  editing = row;
  $("form").innerHTML = Object.entries(T[tab][1]).map(([k,[label,type]]) => `<label>${label}${type === "area" ? `<textarea name="${k}" rows="3">${esc(row?.[k])}</textarea>` : type === "file" ? `<input name="${k}" type="file" accept="image/png,image/jpeg,image/webp">` : `<input name="${k}" type="${type || "text"}" step="any" value="${esc(row?.[k])}">`}</label>`).join("") + `<button class="btn">${row ? "Güncelle" : "Ekle"}</button>`;
}
$("form").onsubmit = async e => {
  e.preventDefault(); say("Kaydediliyor...");
  const rec = {};
  for (const [k,[,type]] of Object.entries(T[tab][1])) {
    const el = e.target.elements[k];
    if (type === "file") {
      const f = el.files[0]; if (!f) continue;
      const path = crypto.randomUUID() + "." + f.name.split(".").pop();
      const up = await db.storage.from("images").upload(path, f);
      if (up.error) return say("Görsel yüklenemedi: " + up.error.message);
      rec[k] = db.storage.from("images").getPublicUrl(path).data.publicUrl;
    } else rec[k] = el.value.trim() || null;
  }
  const { error } = editing ? await db.from(tab).update(rec).eq("id", editing.id) : await db.from(tab).insert(rec);
  if (error) return say("Kaydedilemedi: " + error.message);
  say("Kaydedildi"); load();
};
$("list").onclick = async e => {
  const { e: i, d } = e.target.dataset;
  if (i) { edit(rows[i]); $("form").scrollIntoView(); }
  if (d && confirm("Bu kayıt silinsin mi?")) {
    const { error } = await db.from(tab).delete().eq("id", rows[d].id);
    say(error ? "Silinemedi: " + error.message : "Silindi"); load();
  }
};
$("tabs").innerHTML = Object.entries(T).map(([k,[n]]) => `<button class="btn ghost" data-t="${k}">${n}</button>`).join("") + `<button class="btn" data-t="exit">Çıkış</button>`;
$("tabs").onclick = async e => {
  const t = e.target.dataset.t; if (!t) return;
  if (t === "exit") { await db.auth.signOut(); return location.reload(); }
  tab = t; say(""); load();
};
function open() { $("login").hidden = true; $("panel").hidden = false; load(); }
$("login").onsubmit = async e => {
  e.preventDefault();
  if (!db) return say("Önce config.js içine Supabase bilgilerini yazın.");
  const { error } = await db.auth.signInWithPassword(Object.fromEntries(new FormData(e.target)));
  error ? say("E-posta veya şifre hatalı.") : open();
};
db?.auth.getSession().then(r => r.data.session && open());
