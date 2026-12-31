// Env values pasted into Vercel sometimes carry a leading/trailing space
// (this broke MYSQL_USER, MYSQL_DATABASE and META_GRAPH_VERSION on
// 2026-12-24), so every Meta value is trimmed before use.
const env = (name) => (process.env[name] || '').trim();
const version = () => env('META_GRAPH_VERSION') || 'v21.0';

// META_IG_USER_ID is set to "0" while Instagram is skipped; treat that as
// "not configured" instead of a real account id.
const igUserId = () => {
  const id = env('META_IG_USER_ID');
  return id && id !== '0' ? id : '';
};

let cachedPageToken = null;

// The token saved in Vercel may be a *user* token instead of a *page* token,
// which cannot post to the Page. A user token belonging to a Page admin can
// be exchanged for the Page token through the Graph API, so do that here
// instead of asking for a manual token hunt in Graph API Explorer. If the
// exchange fails (e.g. the saved token already is a page token, or the
// pages_show_list permission is missing), fall back to the saved token so
// the original Meta error still surfaces.
async function pageToken() {
  if (cachedPageToken) return cachedPageToken;
  const saved = env('META_PAGE_ACCESS_TOKEN');
  if (!saved) throw new Error('META_PAGE_ACCESS_TOKEN is not configured.');
  const pageId = env('META_PAGE_ID');
  if (pageId) {
    try {
      const url = `https://graph.facebook.com/${version()}/${pageId}?fields=access_token&access_token=${encodeURIComponent(saved)}`;
      const res = await fetch(url);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.access_token) {
        cachedPageToken = data.access_token;
        return cachedPageToken;
      }
    } catch {
      // Fall through to the saved token below.
    }
  }
  cachedPageToken = saved;
  return cachedPageToken;
}

async function graph(path, params) {
  const token = await pageToken();
  const body = new URLSearchParams({ ...params, access_token: token });
  const res = await fetch(`https://graph.facebook.com/${version()}/${path}`, { method: 'POST', body });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data.error) throw new Error(data?.error?.message || `Meta Graph API failed with HTTP ${res.status}`);
  return data;
}

export async function publishToMeta(post) {
  const caption = [post.main_caption, post.hashtags].filter(Boolean).join('\n\n');
  const result = { fb_post_id: null, ig_post_id: null };
  const errors = [];

  if (post.platform === 'facebook' || post.platform === 'both') {
    try {
      const pageId = env('META_PAGE_ID');
      if (!pageId) throw new Error('META_PAGE_ID is not configured.');
      const data = post.image_url
        ? await graph(`${pageId}/photos`, { url: post.image_url, caption, published: 'true' })
        : await graph(`${pageId}/feed`, { message: caption });
      result.fb_post_id = data.post_id || data.id || null;
    } catch (e) { errors.push(`Facebook: ${e.message}`); }
  }

  // Instagram is skipped for now: with no IG id configured, a "both" post
  // still counts as published on Facebook instead of failing outright.
  if (post.platform === 'instagram' || (post.platform === 'both' && igUserId())) {
    try {
      if (!igUserId()) throw new Error('META_IG_USER_ID is not configured.');
      if (!post.image_url) throw new Error('Instagram publishing requires a public image URL.');
      const container = await graph(`${igUserId()}/media`, { image_url: post.image_url, caption });
      let lastError;
      for (let attempt = 0; attempt < 4; attempt++) {
        try {
          const published = await graph(`${igUserId()}/media_publish`, { creation_id: container.id });
          result.ig_post_id = published.id || null; lastError = null; break;
        } catch (e) { lastError = e; await new Promise(r => setTimeout(r, 1500)); }
      }
      if (lastError) throw lastError;
    } catch (e) { errors.push(`Instagram: ${e.message}`); }
  }

  if (errors.length) {
    const err = new Error(errors.join(' | '));
    err.partial = result;
    throw err;
  }
  return result;
}
