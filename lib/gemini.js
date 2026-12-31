export async function generateCaptions(topic, platform) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY is not configured in Vercel Environment Variables.');
  const model = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
  const prompt = `You are the social media copywriter for Stacklivo Solution, a software house in Multan, Pakistan, founded by Fahad Muneer. Services: websites, mobile apps, AI chatbots, UI/UX design.
Topic/offer: ${topic}
Platform: ${platform}
Return ONLY valid JSON with this exact shape:
{"main_caption":"one polished caption with a clear call to action to message Stacklivo Solution on WhatsApp or DM","hashtags":"8-12 relevant hashtags separated by spaces","group_variations":["5 unique, natural, helpful, non-spammy Facebook Group captions. Each must sound like a real person sharing value, mention Multan/Pakistan naturally where relevant, end with a soft question or invitation, and be different from the others. No excessive emojis, maximum one per caption."]}
Write in professional English. Do not invent prices, fake reviews, fake client numbers, or guarantees.`;
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key.trim() },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.8, responseMimeType: 'application/json' } }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.error?.message || `Gemini API failed with HTTP ${res.status}`);
  const text = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
  let parsed;
  try { parsed = JSON.parse(text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim()); }
  catch { throw new Error('Gemini returned invalid JSON. Please try generating again.'); }
  const variations = Array.isArray(parsed.group_variations) ? parsed.group_variations.map(String).filter(Boolean) : [];
  while (variations.length < 5) variations.push(`${topic} — Stacklivo Solution, Multan. Message us to discuss your project.`);
  return { main_caption: String(parsed.main_caption || ''), hashtags: String(parsed.hashtags || ''), group_variations: variations.slice(0, 5) };
}
