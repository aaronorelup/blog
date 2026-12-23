// ensure(db, schema): runs a feature's .sql file (CREATE TABLE IF NOT EXISTS only, imported as text) once per
// isolate, before that feature's first query. Deploys are git pushes with no migration step and tables are only
// ever added, so this is the whole of it. A failed run is forgotten, so the next call tries again.
const statements = (sql) => sql.replace(/--.*$/gm, '').split(';').map((s) => s.trim()).filter(Boolean);
const done = new Map(); // schema text -> its run

export function ensure(db, schema) {
  if (!done.has(schema)) {
    const run = db.batch(statements(schema).map((s) => db.prepare(s)));
    run.catch(() => done.delete(schema));
    done.set(schema, run);
  }
  return done.get(schema);
}

// read(db, schema, query): query() at once. In a fresh isolate, which most requests of a small site meet, ensure()
// first is one more trip to the database in front of the visitor, for tables that have been there since the first
// one. Only a database without them runs the schema, and is asked again. For one statement or one batch: both fail whole.
export async function read(db, schema, query) {
  try { return await query(); } catch (e) {
    if (!/no such table/i.test(e.message)) throw e;
    await ensure(db, schema);
    return query();
  }
}
