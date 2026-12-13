import { neon } from '@neondatabase/serverless';

const ROW_KEY = 'natal-mm-couple';

function getDatabaseUrl() {
  return process.env.DATABASE_URL || process.env.NETLIFY_DATABASE_URL || '';
}

async function ensureTable(sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS natal_mm_state (
      id TEXT PRIMARY KEY,
      payload JSONB NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;
}

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204 });
  }

  const dbUrl = getDatabaseUrl();
  if (!dbUrl) {
    return jsonResponse(
      { ok: false, error: 'DATABASE_URL nao configurada no ambiente.' },
      500
    );
  }

  const sql = neon(dbUrl);

  try {
    await ensureTable(sql);

    if (req.method === 'GET') {
      const rows = await sql`
        SELECT payload, updated_at
        FROM natal_mm_state
        WHERE id = ${ROW_KEY}
        LIMIT 1
      `;

      if (!rows.length) {
        return jsonResponse({ ok: true, state: null, updatedAt: null });
      }

      return jsonResponse({
        ok: true,
        state: rows[0].payload,
        updatedAt: rows[0].updated_at
      });
    }

    if (req.method === 'PUT' || req.method === 'POST') {
      const body = await req.json();
      const payload = body?.state;
      if (!payload || typeof payload !== 'object') {
        return jsonResponse({ ok: false, error: 'Payload state invalido.' }, 400);
      }

      const rows = await sql`
        INSERT INTO natal_mm_state (id, payload, updated_at)
        VALUES (${ROW_KEY}, ${JSON.stringify(payload)}::jsonb, NOW())
        ON CONFLICT (id)
        DO UPDATE SET
          payload = EXCLUDED.payload,
          updated_at = NOW()
        RETURNING updated_at
      `;

      return jsonResponse({
        ok: true,
        updatedAt: rows[0]?.updated_at || new Date().toISOString()
      });
    }

    return jsonResponse({ ok: false, error: 'Metodo nao permitido.' }, 405);
  } catch (err) {
    console.error('[natal-mm/state] Erro Neon:', err);
    return jsonResponse(
      { ok: false, error: err?.message || 'Erro ao acessar Neon Postgres.' },
      500
    );
  }
}
