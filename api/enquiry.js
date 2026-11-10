// Vercel serverless function: receives the website enquiry form. Logic lives in _enquiry-core.js
// (shared with the Netlify function in netlify/functions/enquiry.mjs).
import { processEnquiry } from "./_enquiry-core.js";

export default async function handler(req, res) {
  const r = await processEnquiry(req.method, req.body);
  if (r.allow) res.setHeader("Allow", r.allow);
  return res.status(r.status).json(r.json);
}
