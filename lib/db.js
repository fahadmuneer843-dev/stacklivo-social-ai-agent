import mysql from 'mysql2/promise';
import fs from 'fs';
import path from 'path';

let pool;
let schemaReady;

export function getPool() {
  if (!pool) {
    const missing = ['MYSQL_HOST','MYSQL_USER','MYSQL_PASSWORD','MYSQL_DATABASE'].filter(k => !process.env[k]);
    if (missing.length) throw new Error(`Missing database environment variables: ${missing.join(', ')}`);
    pool = mysql.createPool({
      host: process.env.MYSQL_HOST,
      port: Number(process.env.MYSQL_PORT || 3306),
      user: process.env.MYSQL_USER,
      password: process.env.MYSQL_PASSWORD,
      database: process.env.MYSQL_DATABASE,
      waitForConnections: true,
      connectionLimit: 5,
      ssl: process.env.MYSQL_SSL === 'false' ? undefined : { rejectUnauthorized: false },
    });
  }
  return pool;
}

export async function ensureSchema() {
  if (!schemaReady) {
    schemaReady = (async () => {
      const sql = fs.readFileSync(path.join(process.cwd(), 'schema.sql'), 'utf8');
      const statements = sql.split(';').map(s => s.trim()).filter(Boolean);
      for (const statement of statements) await getPool().query(statement);
    })().catch(err => { schemaReady = null; throw err; });
  }
  return schemaReady;
}

export async function query(sql, params = []) {
  await ensureSchema();
  const [rows] = await getPool().execute(sql, params);
  return rows;
}

export function parsePost(row) {
  if (!row) return row;
  let variations = row.group_variations;
  if (typeof variations === 'string') { try { variations = JSON.parse(variations); } catch { variations = []; } }
  return { ...row, group_variations: Array.isArray(variations) ? variations : [] };
}
