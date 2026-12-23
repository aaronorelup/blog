// What a post's pictures and videos cost before anyone looks at them. It first parses the raw HTML (rehype-raw, as Astro
// does): Markdown hands <figure> and <ao-*> over as text. Attributes written in the post win.
//
// Every picture that points into public/ gets its file's width and height (no text jumping as pictures load), smaller
// copies to choose from (srcset, src/lib/pictures.js) and data-full="<name>.full.<ext>" when a larger copy sits beside
// it (the image viewer opens that one, else the original). Every picture but one the post opens with loads lazily.
// Every video gets its poster's width and height (a poster is a frame of the video, at its size) and, unless the post
// opens with it, waits: its poster and preload move to data-poster and data-preload, which src/elements/_core/later.js
// puts back as the reader comes near, because no browser holds back a poster by itself. Without JS such a video still
// plays, with no still. A live notebook gets its pictures' width, height and data-full only.
import fs from 'node:fs';
import path from 'node:path';
import rehypeRaw from 'rehype-raw';
import { isLive } from '../../src/data/exempt.js';
import { fileOf, info, smaller, widthsFor } from '../../src/lib/pictures.js';
import { warm } from './pictures.mjs';

const FULL_EXTS = ['.webp', '.png', '.jpg', '.jpeg', '.avif'];
const OPENING = 900;    // characters of text above it: past this a picture or a video starts below the first screen
const COLUMN = 720;     // the post's column (src/styles/post.css)

const GAPS = { 280: 16, 150: 12, 110: 8 };     // the galleries' gaps (src/styles/prose.css) that aren't 14 px

const classes = (node) => [].concat(node.properties?.className || []);
const figures = (node) => node.children.filter((c) => c.tagName === 'figure').length;
// The width of a picture's slot on a wide screen, as the stylesheets lay it out: what its copies are made for, and what
// a browser goes by that can't take it from the layout (sizes="auto"). parents: the nearest first.
function slotOf(parents) {
  const cell = (n, gap) => (COLUMN - gap * (n - 1)) / n;
  const margins = parents.some((p) => p.tagName === 'figure' && !classes(p).includes('flush')) ? 80 : 0;   // the browser's
  for (const [i, p] of parents.entries()) {
    const grid = classes(p).map((c) => /^gallery(?:-(\d+))?$/.exec(c)).find(Boolean) || /minmax\((\d+)px/.exec(p.properties?.style);
    if (grid) {
      const min = +grid[1] || 260, gap = GAPS[min] || 14;
      return cell(Math.max(1, Math.floor((COLUMN + gap) / (min + gap))), gap) - margins;
    }
    if (classes(p).includes('wide')) return COLUMN;       // a row of its own in an ao-compare
    if (p.tagName === 'ao-compare') return cell(parseInt(p.properties.cols, 10) || 2, 14);
    if (p.tagName === 'ao-blind') return cell(Math.min(5, figures(parents[i - 1] || p) || 1), 12);
    if (p.tagName === 'ao-matrix') { const n = String(p.properties.cols || '').split('|').length; return (COLUMN - 10 * n) / (n + 0.8); }
    if (p.tagName === 'ao-slider') return COLUMN - 2;     // inside its border
    if (p.tagName === 'ao-shots') return 132;
  }
  return COLUMN - margins;
}

// `publicDir` is astro.config.mjs's own public/ path.
export default function rehypePostImages({ publicDir: pub }) {
  const parse = rehypeRaw();

  return async (tree, file) => {
    const root = parse(tree, file) || tree;
    const found = [];
    let text = 0;
    (function walk(node, parents) {
      if (node.type === 'text') text += node.value.trim().length;
      const mine = node.type === 'element' && (node.tagName === 'img' || node.tagName === 'video');
      if (mine) found.push({ node, parents, opens: !found.length && text < OPENING });
      const inside = node.type === 'element' ? [node, ...parents] : parents;
      for (const child of node.children || []) walk(child, inside);
      // <template> content lives apart from children
      if (node.content) walk(node.content, inside);
    })(root, []);
    const live = isLive(path.basename(file.path || '', '.md'));

    const image = async (img, parents, opens) => {
      const p = img.properties || (img.properties = {});
      const at = fileOf(pub, p.src);
      if (!at) return;
      const pic = await info(at.file);
      if (pic && p.width == null && p.height == null) { p.width = pic.width; p.height = pic.height; }
      if (p.decoding == null) p.decoding = 'async';
      if (!opens && !live && p.loading == null) p.loading = 'lazy';
      if (p.dataFull == null) {
        const ext = path.extname(at.rel);
        const stem = '/' + at.rel.slice(0, at.rel.length - ext.length);
        for (const e of FULL_EXTS) {
          if (fs.existsSync(path.join(pub, stem + '.full' + e))) { p.dataFull = stem + '.full' + e; break; }
        }
      }
      // ao-pan shows its picture at its height and pans it: the column's width says nothing about it.
      if (live || !pic || p.srcSet != null || classes(img).includes('pixelated') || parents.some((n) => n.tagName === 'ao-pan')) return;
      const slot = slotOf(parents);
      const set = await smaller(pub, p.src, { widths: widthsFor(slot) });
      if (!set) return;
      p.srcSet = set.srcset;
      if (p.sizes == null) {
        p.sizes = `${p.loading === 'lazy' && p.width != null && p.height != null ? 'auto, ' : ''}(max-width: 760px) calc(100vw - 36px), ${Math.ceil(slot)}px`;
      }
      warm(set.file, set.widths);
    };

    const video = async (el, opens) => {
      if (live) return;
      const p = el.properties || (el.properties = {});
      const at = fileOf(pub, p.poster);
      const still = at && await info(at.file);
      if (still && p.width == null && p.height == null) { p.width = still.width; p.height = still.height; }
      if (opens || p.autoPlay || !still) return;
      p.dataPoster = p.poster;
      delete p.poster;
      if (p.preload !== 'none') { p.dataPreload = p.preload || 'metadata'; p.preload = 'none'; }
    };

    await Promise.all(found.map(({ node, parents, opens }) =>
      (node.tagName === 'img' ? image(node, parents, opens) : video(node, opens))));
    return root;
  };
}
