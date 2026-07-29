/**
 * @module core/db
 * @description SQLite-based persistence layer for tracking indexing history.
 * Prevents duplicate submissions and provides reporting stats.
 *
 * @author kilicdev
 * @license MIT
 */

import Database from 'better-sqlite3';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'indexing_history.db');

class IndexingDB {
  constructor() {
    this.db = new Database(DB_PATH);
    this.init();
  }

  /**
   * Initialize the database schema.
   */
  init() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        url TEXT NOT NULL,
        engine TEXT NOT NULL,
        status TEXT NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(url, engine)
      );

      CREATE INDEX IF NOT EXISTS idx_url_engine ON history(url, engine);
    `);
  }

  /**
   * Check if a URL has already been successfully indexed by a specific engine.
   *
   * @param {string} url - The URL to check.
   * @param {string} engine - The search engine identifier.
   * @returns {Promise<boolean>} True if already indexed.
   */
  async isIndexed(url, engine) {
    const row = this.db.prepare('SELECT id FROM history WHERE url = ? AND engine = ? AND status = ?')
      .get(url, engine, 'success');
    return !!row;
  }

  /**
   * Record an indexing result for a URL and engine.
   *
   * @param {string} url - The submitted URL.
   * @param {string} engine - The search engine identifier.
   * @param {string} status - The result status.
   */
  async recordResult(url, engine, status) {
    const stmt = this.db.prepare(`
      INSERT INTO history (url, engine, status)
      VALUES (?, ?, ?)
      ON CONFLICT(url, engine) DO UPDATE SET
        status = excluded.status,
        timestamp = CURRENT_TIMESTAMP
    `);
    stmt.run(url, engine, status);
  }

  /**
   * Get aggregated indexing statistics grouped by engine and status.
   *
   * @returns {Object[]} Array of { engine, status, count } objects.
   */
  getStats() {
    return this.db.prepare('SELECT engine, status, COUNT(*) as count FROM history GROUP BY engine, status').all();
  }
}

export const db = new IndexingDB();
export default db;
