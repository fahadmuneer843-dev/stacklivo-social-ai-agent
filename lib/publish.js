import { query, parsePost } from './db';
import { publishToMeta } from './meta';

export async function publishPostById(id) {
  const rows = await query('SELECT * FROM posts WHERE id = ?', [id]);
  if (!rows.length) throw new Error('Post not found.');
  const post = parsePost(rows[0]);
  try {
    const result = await publishToMeta(post);
    await query("UPDATE posts SET status='published', fb_post_id=?, ig_post_id=?, error_log=NULL, published_at=NOW() WHERE id=?",
      [result.fb_post_id, result.ig_post_id, id]);
    return { ok: true, ...result };
  } catch (e) {
    const partial = e.partial || {};
    await query("UPDATE posts SET status='failed', fb_post_id=COALESCE(?,fb_post_id), ig_post_id=COALESCE(?,ig_post_id), error_log=? WHERE id=?",
      [partial.fb_post_id || null, partial.ig_post_id || null, e.message, id]);
    throw e;
  }
}
