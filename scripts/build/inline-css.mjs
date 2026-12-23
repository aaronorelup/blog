// A page's own stylesheets, written into its <head> after the build (astro:build:done): every <link rel="stylesheet">
// to a file of /_astro/ becomes <style data-href="that file">, in its place, so the first paint waits for no second
// trip after the HTML. The files stay in /_astro/. data-href names each sheet, which is how the homepage overlay
// knows which of a fetched page's it already has (src/scripts/home/overlay/load-view.js). The dev server links them.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const LINK = /<link rel="stylesheet" href="(\/_astro\/[^"]+\.css)"( data-[\w-]+)?>/g;

// The page's HTML with its sheets inlined: read(href) → that file's text.
export function inlined(html, read) {
  const end = html.indexOf('</head>');
  if (end < 0) return html;
  return html.slice(0, end).replace(LINK, (_, href, mark = '') => `<style data-href="${href}"${mark}>${read(href).trim()}</style>`) + html.slice(end);
}

export default function inlineCss() {
  return {
    name: 'inline-css',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const sheets = new Map();
        const read = (href) => {
          if (!sheets.has(href)) {
            const css = fs.readFileSync(path.join(dist, href), 'utf8');
            // In a page a relative address would be read against the page, and "</style" would end the sheet. (A
            // drawing inlined as data: has url()s of its own.)
            const bad = css.replace(/(["'])data:.*?\1/gs, '').match(/url\((?!["']?(?:\/|#|data:|https?:)|\))[^)]{0,60}|<\/style/i);
            if (bad) throw new Error(`${href} can't be inlined in a page: ${bad[0]}`);
            sheets.set(href, css);
          }
          return sheets.get(href);
        };
        let pages = 0;
        for (const f of fs.globSync('**/*.html', { cwd: dist })) {
          const file = path.join(dist, f);
          const html = fs.readFileSync(file, 'utf8');
          const out = inlined(html, read);
          if (out === html) continue;
          fs.writeFileSync(file, out);
          pages += 1;
        }
        logger.info(`stylesheets: ${sheets.size} written into ${pages} pages`);
      },
    },
  };
}
