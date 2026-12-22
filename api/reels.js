// Vercel serverless function: returns the latest Instagram reels of @growtharcmedia.in
// for the "Meta Ads, Explained On Instagram" section of the home page.
//
// Set in Vercel → Project → Settings → Environment Variables:
//   INSTAGRAM_ACCESS_TOKEN - a long-lived Instagram API token for @growtharcmedia.in
//                            (Instagram API with Instagram Login, scope instagram_business_basic)
// Without the token this returns 503 and the page keeps its built-in reels.
//
// The response is cached at Vercel's edge for 10 minutes, so a new reel shows up
// on the site within about 10 minutes of being posted.

const FIELDS = 'id,media_type,media_product_type,media_url,thumbnail_url,permalink,timestamp';
const LIMIT = 6;

export default async function handler(req, res) {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ error: 'not_configured' });
  }
  try {
    const url = `https://graph.instagram.com/me/media?fields=${FIELDS}&limit=25&access_token=${encodeURIComponent(token)}`;
    const r = await fetch(url);
    if (!r.ok) throw new Error(`instagram ${r.status}`);
    const data = await r.json();
    const reels = (data.data || [])
      .filter((m) => m.media_type === 'VIDEO' && m.media_url && m.permalink)
      .slice(0, LIMIT)
      .map((m) => ({
        id: String(m.id),
        video: m.media_url,
        poster: m.thumbnail_url || '',
        link: m.permalink,
        date: m.timestamp,
      }));
    res.setHeader('Cache-Control', 's-maxage=600, stale-while-revalidate=3600');
    return res.status(200).json({ reels });
  } catch (err) {
    console.error('reels:', err.message);
    res.setHeader('Cache-Control', 's-maxage=60');
    return res.status(502).json({ error: 'instagram_unavailable' });
  }
}
