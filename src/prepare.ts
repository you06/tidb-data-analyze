import { createZeroCluster, createConnection } from "./db.js";
import { characters } from "./characters.js";
import { generateReviews } from "./review-generator.js";

const REVIEW_COUNT = 1000;

async function main() {
  // 1. Create TiDB Zero cluster
  console.log("Creating TiDB Zero cluster...");
  const cluster = await createZeroCluster();
  console.log(`Cluster ready: ${cluster.host}:${cluster.port}`);

  // 2. Connect
  const conn = await createConnection(cluster);
  console.log("Connected to TiDB.");

  try {
    // 3. Create tables
    console.log("Creating tables...");
    await conn.execute(`DROP TABLE IF EXISTS reviews`);
    await conn.execute(`DROP TABLE IF EXISTS characters`);

    await conn.execute(`
      CREATE TABLE characters (
        id INT PRIMARY KEY,
        name VARCHAR(50) NOT NULL,
        color VARCHAR(30) NOT NULL,
        height VARCHAR(30) NOT NULL,
        personality VARCHAR(50) NOT NULL,
        hairstyle VARCHAR(50) NOT NULL
      )
    `);

    await conn.execute(`
      CREATE TABLE reviews (
        id INT PRIMARY KEY AUTO_INCREMENT,
        content TEXT NOT NULL,
        content_vector VECTOR(1024) GENERATED ALWAYS AS (
          EMBED_TEXT("tidbcloud_free/amazon/titan-embed-text-v2", content)
        ) STORED,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FULLTEXT INDEX idx_content_fts (content) WITH PARSER MULTILINGUAL,
        VECTOR INDEX idx_content_vec ((VEC_COSINE_DISTANCE(content_vector)))
      )
    `);
    console.log("Tables created.");

    // 4. Insert characters
    console.log("Inserting characters...");
    for (const c of characters) {
      await conn.execute(
        `INSERT INTO characters (id, name, color, height, personality, hairstyle) VALUES (?, ?, ?, ?, ?, ?)`,
        [c.id, c.name, c.color, c.height, c.personality, c.hairstyle],
      );
    }
    console.log(`${characters.length} characters inserted.`);

    // 5. Generate and insert reviews
    console.log(`Generating ${REVIEW_COUNT} reviews...`);
    const reviews = generateReviews(REVIEW_COUNT);

    // Small batch size because each insert triggers auto-embedding via TiDB Cloud Inference.
    console.log("Inserting reviews (batch of 5)...");
    const BATCH = 100;
    for (let i = 0; i < reviews.length; i += BATCH) {
      const batch = reviews.slice(i, i + BATCH);
      const placeholders = batch.map(() => "(?)").join(", ");
      await conn.execute(
        `INSERT INTO reviews (content) VALUES ${placeholders}`,
        batch,
      );
      if ((i + BATCH) % 50 === 0 || i + BATCH >= reviews.length) {
        console.log(`  ${Math.min(i + BATCH, reviews.length)} / ${reviews.length}`);
      }
    }
    console.log("Done! All data inserted.");
  } finally {
    await conn.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
