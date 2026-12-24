const version = () => process.env.META_GRAPH_VERSION || 'v21.0';

async function graph(path, params) {
  const token = process.env.META_PAGE_ACCESS_TOKEN;
  if (!token) throw new Error('META_PAGE_ACCESS_TOKEN is not configured.');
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
      if (!process.env.META_PAGE_ID) throw new Error('META_PAGE_ID is not configured.');
      const data = post.image_url
        ? await graph(`${process.env.META_PAGE_ID}/photos`, { url: post.image_url, caption, published: 'true' })
        : await graph(`${process.env.META_PAGE_ID}/feed`, { message: caption });
      result.fb_post_id = data.post_id || data.id || null;
    } catch (e) { errors.push(`Facebook: ${e.message}`); }
  }

  if (post.platform === 'instagram' || post.platform === 'both') {
    try {
      if (!process.env.META_IG_USER_ID) throw new Error('META_IG_USER_ID is not configured.');
      if (!post.image_url) throw new Error('Instagram publishing requires a public image URL.');
      const container = await graph(`${process.env.META_IG_USER_ID}/media`, { image_url: post.image_url, caption });
      let lastError;
      for (let attempt = 0; attempt < 4; attempt++) {
        try {
          const published = await graph(`${process.env.META_IG_USER_ID}/media_publish`, { creation_id: container.id });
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
