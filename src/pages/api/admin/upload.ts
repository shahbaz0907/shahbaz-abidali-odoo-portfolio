import type { APIRoute } from 'astro';
import { requireAdmin } from '../../../lib/auth';
import { getCfEnv } from '../../../lib/env';

const MAX_BYTES = 1_500_000; // ~1.5 MB to stay safely within D1 row size limits

export const POST: APIRoute = async (context) => {
  const session = await requireAdmin(context);
  if (!session) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const db = getCfEnv().DB;
  if (!db) {
    return new Response(JSON.stringify({ error: 'D1 database (DB) is not bound.' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  try {
    const formData = await context.request.formData();
    const file = formData.get('file') as File | null;
    const assetKey = String(formData.get('asset_key') || '').trim();

    if (!file || !assetKey) {
      return new Response(JSON.stringify({ error: 'File and asset_key are required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (file.size > MAX_BYTES) {
      return new Response(JSON.stringify({ error: 'File exceeds 1.5 MB free-tier D1 asset limit.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64 = btoa(binary);

    await db
      .prepare(
        `INSERT INTO media_assets (asset_key, filename, content_type, data_base64, size_bytes, updated_at)
         VALUES (?, ?, ?, ?, ?, datetime('now'))
         ON CONFLICT(asset_key) DO UPDATE SET
           filename = excluded.filename,
           content_type = excluded.content_type,
           data_base64 = excluded.data_base64,
           size_bytes = excluded.size_bytes,
           updated_at = datetime('now')`
      )
      .bind(assetKey, file.name, file.type || 'application/octet-stream', base64, file.size)
      .run();

    const publicUrl = assetKey === 'resume_pdf' ? '/api/resume' : `/api/media/${assetKey}`;
    return new Response(JSON.stringify({ ok: true, url: publicUrl, filename: file.name }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
