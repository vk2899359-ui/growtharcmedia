// Netlify function: receives the website enquiry form (POST /api/enquiry -> here, see netlify.toml).
import { processEnquiry } from "../../api/_enquiry-core.js";

export default async (req) => {
  const raw = req.method === "POST" ? await req.text() : "";
  const r = await processEnquiry(req.method, raw);
  const headers = { "Content-Type": "application/json" };
  if (r.allow) headers.Allow = r.allow;
  return new Response(JSON.stringify(r.json), { status: r.status, headers });
};
