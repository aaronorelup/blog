# src/content

- Write from `WRITING.md` and `PREVIEWS.md`, not from an older post: many predate them.
- `posts/<slug>.md`: the file name is the URL (`/ledger/<slug>/`) and never changes once out (a rename needs a `301`
  in `public/_redirects`). `notes/<slug>.md` is a split post's making-of, `post:` the same slug.
- `now/<YYYY-MM-DD>.md`: an update is a new file named by today's date, never an edit to an old one. It waits for
  Aaron's OK like a post.
- The `<ao-*>` tags and attributes are frozen. A rewrite keeps every component, video, audio and iframe block byte
  for byte: `node scripts/tools/element-usage.mjs --diff <old> <new> [notes]`.
- AO-028 is `HELD` for Aaron's own rewrite (`src/data/exempt.js`): rules only warn on it.
