import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

function wrapNodeSqlite(dbSync) {
  let open = true;
  let txDepth = 0;

  const normalizeParam = (value) => {
    if (value === undefined) return null;
    if (typeof value === "boolean") return value ? 1 : 0;
    return value;
  };

  const wrapStatement = (stmt) => ({
    get(...args) {
      return stmt.get(...args.map(normalizeParam));
    },
    all(...args) {
      return stmt.all(...args.map(normalizeParam));
    },
    run(...args) {
      return stmt.run(...args.map(normalizeParam));
    },
  });

  return {
    get open() {
      return open;
    },
    exec(sql) {
      dbSync.exec(sql);
      return this;
    },
    pragma(sql, options = {}) {
      const clean = String(sql || "").trim();
      if (!clean) return [];
      if (clean.includes("=")) {
        dbSync.exec(`PRAGMA ${clean}`);
        return [];
      }
      const rows = dbSync.prepare(`PRAGMA ${clean}`).all();
      if (options && options.simple) {
        if (!rows.length) return undefined;
        const first = rows[0];
        const keys = Object.keys(first);
        return keys.length ? first[keys[0]] : undefined;
      }
      return rows;
    },
    prepare(sql) {
      return wrapStatement(dbSync.prepare(sql));
    },
    transaction(fn) {
      return (...args) => {
        const depth = txDepth;
        txDepth += 1;
        const savepoint = `sp_compat_${depth}`;
        if (depth === 0) {
          dbSync.exec("BEGIN IMMEDIATE");
        } else {
          dbSync.exec(`SAVEPOINT ${savepoint}`);
        }
        try {
          const result = fn(...args);
          if (depth === 0) {
            dbSync.exec("COMMIT");
          } else {
            dbSync.exec(`RELEASE SAVEPOINT ${savepoint}`);
          }
          return result;
        } catch (err) {
          if (depth === 0) {
            try {
              dbSync.exec("ROLLBACK");
            } catch {
              // ignore rollback errors if already closed
            }
          } else {
            try {
              dbSync.exec(`ROLLBACK TO SAVEPOINT ${savepoint}`);
              dbSync.exec(`RELEASE SAVEPOINT ${savepoint}`);
            } catch {
              // ignore savepoint rollback error
            }
          }
          throw err;
        } finally {
          txDepth = Math.max(0, txDepth - 1);
        }
      };
    },
    close() {
      if (open) {
        open = false;
        dbSync.close();
      }
    },
  };
}

export function openSqliteDatabase(databasePath) {
  if (process.env.FORCE_NODE_SQLITE !== "1") {
    try {
      const BetterSqlite3 = require("better-sqlite3");
      return new BetterSqlite3(databasePath);
    } catch (error) {
      const message = String(error?.message || "");
      const code = String(error?.code || "");
      const isNativeAbiError =
        code === "ERR_DLOPEN_FAILED" ||
        code === "MODULE_NOT_FOUND" ||
        message.includes("NODE_MODULE_VERSION") ||
        message.includes("better_sqlite3.node");
      if (!isNativeAbiError) {
        throw error;
      }
      console.warn(
        `better-sqlite3 native binary unavailable (${code || "ABI mismatch"}); falling back to Node built-in node:sqlite.`,
      );
    }
  }

  try {
    const sqlite = require("node:sqlite");
    return wrapNodeSqlite(new sqlite.DatabaseSync(databasePath));
  } catch (nodeSqliteError) {
    console.warn(`node:sqlite unavailable (${nodeSqliteError.message}); retrying better-sqlite3 in-memory fallback.`);
    const BetterSqlite3 = require("better-sqlite3");
    return new BetterSqlite3(databasePath);
  }
}

