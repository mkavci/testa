// Supabase > Project Settings > API. "anon/publishable" anahtarı yazın, service_role ASLA.
const CFG = {
  url: "https://gqmcyuppybjtgnnkuvzh.supabase.co", key: "sb_publishable_F4w_13n56RjT8STRDYp_yQ_KLzzi1V-",
  phone: "0500 000 00 00", address: "Adresinizi yazın", hours: "Pazartesi - Cumartesi 09:00-18:00"
};
const db = CFG.url ? supabase.createClient(CFG.url, CFG.key) : null;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
