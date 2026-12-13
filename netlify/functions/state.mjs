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

// Merge inteligente por secao para evitar que um celular sobrescreva o outro
function applyPatch(current, patch) {
  const base = current && typeof current === 'object' ? { ...current } : {};
  if (!patch || typeof patch !== 'object') return base;

  for (const [key, value] of Object.entries(patch)) {
    if (key === 'bingoBoards' && value && typeof value === 'object') {
      base.bingoBoards = {
        ...(base.bingoBoards || {}),
        ...value
      };
    } else if (key === 'movieRating' && value && value.movieId) {
      const movies = Array.isArray(base.movies) ? [...base.movies] : [];
      const idx = movies.findIndex((m) => m.id === value.movieId);
      if (idx !== -1) {
        movies[idx] = {
          ...movies[idx],
          [value.field]: value.rating
        };
        base.movies = movies;
      }
    } else if (key === 'bingoWinner') {
      // Primeiro a vencer mantem o titulo ate alguem resetar (null)
      if (value === null || !base.bingoWinner) {
        base.bingoWinner = value;
      }
    } else {
      base[key] = value;
    }
  }
  return base;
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

    if (req.method === 'PATCH') {
      const body = await req.json();
      const patch = body?.patch;
      if (!patch || typeof patch !== 'object') {
        return jsonResponse({ ok: false, error: 'Payload patch invalido.' }, 400);
      }

      const existing = await sql`
        SELECT payload FROM natal_mm_state WHERE id = ${ROW_KEY} LIMIT 1
      `;
      const current = existing.length ? existing[0].payload : (body.fallbackState || {});
      const merged = applyPatch(current, patch);

      const rows = await sql`
        INSERT INTO natal_mm_state (id, payload, updated_at)
        VALUES (${ROW_KEY}, ${JSON.stringify(merged)}::jsonb, NOW())
        ON CONFLICT (id)
        DO UPDATE SET
          payload = EXCLUDED.payload,
          updated_at = NOW()
        RETURNING payload, updated_at
      `;

      return jsonResponse({
        ok: true,
        state: rows[0]?.payload || merged,
        updatedAt: rows[0]?.updated_at || new Date().toISOString()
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
