import type { APIRoute } from 'astro';
import { getMediaAsset } from '../../lib/db';
import { getCfEnv } from '../../lib/env';

export const GET: APIRoute = async ({ redirect }) => {
  const db = getCfEnv().DB;
  const asset = await getMediaAsset(db, 'profile_photo');

  if (asset) {
    const binary = atob(asset.data_base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Response(bytes, {
      status: 200,
      headers: {
        'Content-Type': asset.content_type || 'image/jpeg',
        'Cache-Control': 'public, max-age=300',
      },
    });
  }

  return redirect('/images/default-avatar.svg');
};
