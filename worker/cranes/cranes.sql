-- The string of paper cranes' one table (cranes/serve.js), in the D1 database blog-reads (binding DB), made by
-- lib/sql.js's ensure() on first use. One row per crane: its number (AUTOINCREMENT: never given twice, even when a
-- row is removed), the post it was folded from and the UTC day. Nothing about the reader is kept: no IP address, no
-- browser, no cookie, no country, no time of day.
CREATE TABLE IF NOT EXISTS cranes (
  n INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  day TEXT NOT NULL
);
