import type { APIRoute } from 'astro';
import { getMediaAsset } from '../../lib/db';
import { getCfEnv } from '../../lib/env';

export const GET: APIRoute = async ({ locals, redirect }) => {
  const db = getCfEnv().DB;
  const asset = await getMediaAsset(db, 'resume_pdf');

  if (asset) {
    const binary = atob(asset.data_base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new Response(bytes, {
      status: 200,
      headers: {
        'Content-Type': asset.content_type || 'application/pdf',
        'Content-Disposition': `attachment; filename="${asset.filename || 'Shahbaz_Abidali_Odoo_Developer_Resume.pdf'}"`,
        'Cache-Control': 'no-cache',
      },
    });
  }

  return redirect('/resume/Shahbaz_Abidali_Odoo_Developer_Resume.pdf');
};
