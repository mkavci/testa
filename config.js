// Supabase > Project Settings > API. "anon/publishable" anahtarı yazın, service_role ASLA.
const CFG = {
  url: "", key: "",
  phone: "0500 000 00 00", address: "Adresinizi yazın", hours: "Pazartesi - Cumartesi 09:00-18:00"
};
const db = CFG.url ? supabase.createClient(CFG.url, CFG.key) : null;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
