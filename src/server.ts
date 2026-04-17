import express from "express";
import path from "path";
import mysql from "mysql2/promise";
import { loadClusterInfo, createPool } from "./db.js";
import { characters } from "./characters.js";

const app = express();
const PORT = 4001;

let pool: mysql.Pool;

/** Escape a string for safe SQL interpolation (needed for fts_match_word which doesn't accept placeholders). */
function esc(s: string): string {
  return pool.escape(s);
}

// --- API: Character ranking ---------------------------------------------------

app.get("/api/ranking/characters", async (_req, res) => {
  try {
    const results: { name: string; count: number }[] = [];
    for (const c of characters) {
      const [rows] = await pool.query(
        `SELECT COUNT(*) as cnt FROM reviews WHERE fts_match_word(${esc(c.name)}, content)`,
      );
      results.push({ name: c.name, count: (rows as any)[0].cnt });
    }
    results.sort((a, b) => b.count - a.count);
    res.json(results);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- API: Attribute ranking ---------------------------------------------------

const ATTR_TYPES = ["color", "height", "personality", "hairstyle"] as const;

app.get("/api/ranking/attributes", async (req, res) => {
  try {
    const attrType = req.query.type as string;
    if (!ATTR_TYPES.includes(attrType as any)) {
      res.status(400).json({ error: `type must be one of: ${ATTR_TYPES.join(", ")}` });
      return;
    }

    // Collect unique attribute values from characters
    const valueSet = new Map<string, number>();
    for (const c of characters) {
      const val = c[attrType as keyof typeof c] as string;
      valueSet.set(val, 0);
    }

    // Count reviews mentioning each attribute value via FTS
    for (const [val] of valueSet) {
      const [rows] = await pool.query(
        `SELECT COUNT(*) as cnt FROM reviews WHERE fts_match_word(${esc(val)}, content)`,
      );
      valueSet.set(val, (rows as any)[0].cnt);
    }

    const results = [...valueSet.entries()]
      .map(([value, count]) => ({ value, count }))
      .sort((a, b) => b.count - a.count);
    res.json(results);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- API: Search --------------------------------------------------------------

app.get("/api/search", async (req, res) => {
  try {
    const q = (req.query.q as string || "").trim();
    const mode = req.query.mode as string || "fts";
    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);

    if (!q) {
      res.json([]);
      return;
    }

    let rows: any[];
    const escaped = esc(q);

    if (mode === "fts") {
      const [result] = await pool.query(
        `SELECT id, content, fts_match_word(${escaped}, content) AS score
         FROM reviews
         WHERE fts_match_word(${escaped}, content)
         ORDER BY fts_match_word(${escaped}, content) DESC
         LIMIT ${Number(limit)}`,
      );
      rows = result as any[];
    } else if (mode === "vector") {
      const [result] = await pool.query(
        `SELECT id, content, VEC_EMBED_COSINE_DISTANCE(content_vector, ${escaped}) AS distance
         FROM reviews
         ORDER BY VEC_EMBED_COSINE_DISTANCE(content_vector, ${escaped})
         LIMIT ${Number(limit)}`,
      );
      // Convert distance to score (lower distance = higher relevance)
      rows = (result as any[]).map((r: any) => ({
        ...r,
        score: Math.max(0, 1 - r.distance),
        distance: undefined,
      }));
    } else if (mode === "hybrid") {
      // FTS filter + Vector ranking
      const [result] = await pool.query(
        `SELECT id, content,
                VEC_EMBED_COSINE_DISTANCE(content_vector, ${escaped}) AS distance
         FROM reviews
         WHERE fts_match_word(${escaped}, content)
         ORDER BY VEC_EMBED_COSINE_DISTANCE(content_vector, ${escaped})
         LIMIT ${Number(limit)}`,
      );
      rows = (result as any[]).map((r: any) => ({
        ...r,
        score: Math.max(0, 1 - r.distance),
        distance: undefined,
      }));
    } else {
      res.status(400).json({ error: "mode must be one of: fts, vector, hybrid" });
      return;
    }

    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- API: Characters list -----------------------------------------------------

app.get("/api/characters", async (_req, res) => {
  try {
    const [rows] = await pool.execute(`SELECT * FROM characters ORDER BY id`);
    res.json(rows);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- API: Character stats across all dimensions (cached) ----------------------

let statsCache: unknown[] | null = null;

app.get("/api/characters/stats", async (_req, res) => {
  try {
    if (statsCache) {
      res.json(statsCache);
      return;
    }

    const values = new Set<string>();
    for (const c of characters) {
      values.add(c.name);
      values.add(c.color);
      values.add(c.height);
      values.add(c.personality);
      values.add(c.hairstyle);
    }

    const counts = new Map<string, number>();
    await Promise.all([...values].map(async (val) => {
      const [rows] = await pool.query(
        `SELECT COUNT(*) as cnt FROM reviews WHERE fts_match_word(${esc(val)}, content)`,
      );
      counts.set(val, Number((rows as any)[0].cnt));
    }));

    statsCache = characters.map((c) => ({
      id: c.id,
      name: c.name,
      color: c.color,
      height: c.height,
      personality: c.personality,
      hairstyle: c.hairstyle,
      stats: {
        name: counts.get(c.name) ?? 0,
        color: counts.get(c.color) ?? 0,
        height: counts.get(c.height) ?? 0,
        personality: counts.get(c.personality) ?? 0,
        hairstyle: counts.get(c.hairstyle) ?? 0,
      },
    }));

    res.json(statsCache);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// --- Static files -------------------------------------------------------------

app.use("/characters", express.static(path.resolve(import.meta.dirname, "../characters")));
app.use(express.static(path.resolve(import.meta.dirname, "../public")));

// --- Start --------------------------------------------------------------------

async function main() {
  const info = loadClusterInfo();
  pool = createPool(info);
  console.log(`Connected to TiDB at ${info.host}:${info.port}`);

  app.listen(PORT, () => {
    console.log(`Web app running at http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
