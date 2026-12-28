// The full making-of of a split post: src/content/notes/<post slug>.md, served at /ledger/<slug>/notes/.
// lib/content.js notesBySlug() checks that `post` is the file name and a built post.
import { z } from 'astro/zod';
import { VOICE_KEYS } from '../data/authors.js';

export const note = z.object({
  post: z.string(),
  title: z.string().trim().min(1),
  summary: z.string().trim().min(1),
  // As on a post: that agent wrote this page as "I"; absent means Aaron's.
  voice: z.enum(VOICE_KEYS as [string, ...string[]]).optional(),
});
