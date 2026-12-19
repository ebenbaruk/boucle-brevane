import { DatabaseSync } from "node:sqlite";
import path from "node:path";

let db: DatabaseSync | null = null;

function open() {
  if (!db) {
    db = new DatabaseSync(path.join(process.cwd(), "data", "brevane.db"), { readOnly: true });
  }
  return db;
}

export type Rows = Record<string, unknown>[];

/** Exécute une requête en lecture seule. Refuse tout ce qui n'est pas un SELECT / WITH. */
export function runSql(sql: string, limit = 200): { columns: string[]; rows: Rows; truncated: boolean } {
  const clean = sql.trim().replace(/;+\s*$/, "");
  if (!/^(select|with)\b/i.test(clean) || /;/.test(clean)) {
    throw new Error("Seules les requêtes SELECT (ou WITH … SELECT) d'une seule instruction sont autorisées.");
  }
  const stmt = open().prepare(`SELECT * FROM (${clean}) LIMIT ${limit + 1}`);
  const rows = stmt.all() as Rows;
  const truncated = rows.length > limit;
  const out = truncated ? rows.slice(0, limit) : rows;
  return { columns: out[0] ? Object.keys(out[0]) : [], rows: out, truncated };
}

/** Compte et somme sur toute la requête, sans limite. */
export function aggregate(sql: string, valueColumn: string) {
  const clean = sql.trim().replace(/;+\s*$/, "");
  if (!/^(select|with)\b/i.test(clean) || /;/.test(clean)) {
    throw new Error("Seules les requêtes SELECT d'une seule instruction sont autorisées.");
  }
  const col = valueColumn.replace(/[^a-zA-Z0-9_]/g, "");
  const r = open()
    .prepare(`SELECT COUNT(*) AS n, COALESCE(SUM("${col}"),0) AS total FROM (${clean})`)
    .get() as { n: number; total: number };
  return { n: Number(r.n), total: Number(r.total) };
}

export function schemaText() {
  const d = open();
  const tables = d.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all() as { name: string }[];
  return tables
    .map(({ name }) => {
      const cols = d.prepare(`PRAGMA table_info(${name})`).all() as { name: string }[];
      const n = (d.prepare(`SELECT COUNT(*) AS n FROM ${name}`).get() as { n: number }).n;
      return `${name} (${n} lignes) : ${cols.map((c) => c.name).join(", ")}`;
    })
    .join("\n");
}

/** Requête paramétrée (paramètres nommés :nom) en lecture seule. */
export function runSqlParams(sql: string, params: Record<string, string | number | null>, limit = 50) {
  const clean = sql.trim().replace(/;+\s*$/, "");
  if (!/^(select|with)\b/i.test(clean) || /;/.test(clean)) {
    throw new Error("Seules les requêtes SELECT d'une seule instruction sont autorisées.");
  }
  const stmt = open().prepare(`SELECT * FROM (${clean}) LIMIT ${limit + 1}`);
  const used = Object.fromEntries(Object.entries(params).filter(([k]) => new RegExp(`[:$@]${k}\\b`).test(clean)));
  const rows = stmt.all(used) as Rows;
  return { rows: rows.slice(0, limit), truncated: rows.length > limit };
}

/** Requête interne (moteurs déterministes) : toutes les lignes, paramètres nommés possibles. */
export function q<T = Record<string, unknown>>(sql: string, params: Record<string, string | number | null> = {}): T[] {
  return open().prepare(sql).all(params) as T[];
}
