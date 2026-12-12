// Envia a mensagem do dia para quem escolheu o horário atual (horário de Brasília).
import { readFileSync } from "node:fs";

const APP_ID = process.env.ONESIGNAL_APP_ID;
const API_KEY = process.env.ONESIGNAL_API_KEY;
const SITE_URL = process.env.SITE_URL || "";
const TESTE = process.env.TESTE === "sim";

if (!APP_ID || !API_KEY) { console.error("Faltam os segredos ONESIGNAL_APP_ID e ONESIGNAL_API_KEY."); process.exit(1); }

const msgs = JSON.parse(readFileSync(new URL("../messages.json", import.meta.url)));
const sp = new Date(Date.now() - 3 * 3600e3);            // Brasília = UTC-3
const hora = String(sp.getUTCHours());
const dia = Math.floor((sp - Date.UTC(sp.getUTCFullYear(), 0, 0)) / 864e5);
const texto = msgs[dia % msgs.length];

const body = {
  app_id: APP_ID,
  target_channel: "push",
  headings: { en: "Eu do Futuro", pt: "Eu do Futuro" },
  contents: { en: texto, pt: texto },
  ...(SITE_URL ? { url: SITE_URL } : {}),
  ...(TESTE
    ? { included_segments: ["Total Subscriptions"] }
    : { filters: [
        { field: "tag", key: "h1", relation: "=", value: hora },
        { operator: "OR" },
        { field: "tag", key: "h2", relation: "=", value: hora },
      ] }),
};

console.log(TESTE ? "Modo teste: enviando para todos." : `Hora ${hora}h — mensagem ${dia % msgs.length + 1}`);
const r = await fetch("https://api.onesignal.com/notifications?c=push", {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Key ${API_KEY}` },
  body: JSON.stringify(body),
});
const out = await r.text();
console.log(r.status, out);
if (!r.ok) process.exit(1);
