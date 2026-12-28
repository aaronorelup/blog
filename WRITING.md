# Writing a post for aaronorelup.com

Read this and `PREVIEWS.md` before touching a post. Don't copy an older post's style: many predate these rules.
`npm run check` enforces the caps, the banned phrases and the punctuation rules; this file is the rest.

## Who reads it

A guy in his 20s or 30s who found the link on X: into AI, tech, art and making things, not a programmer, never been
here. He doesn't know Jefrie, MiniMax-H3, a LoRA or a worktree. Aaron's boss, coworkers and friends read it too. The
blog sells nothing: give the most useful stuff in the least time, and let him stop when he has it.

## Four layers

The title, the description and the callout are read together, word for word. Between them they hold everything the
post found, and nothing is said twice across the three. Then the post starts over and stands on its own (Aaron,
25 Nov 2026).

1. **Title: what the post is about.** A plain label a newcomer gets in five seconds, named the way he would name it
   ("my AI-made TV series", not "Episode 5"). No teaser, twist, withheld answer or pun. Aim for 60 characters. Don't
   start every title with "I" or "How".
2. **Description (`summary`): what I did or tested and what question it answers, then stop.** Never the result (that
   is the card's) and never a tease ("here's what happened"). Most fit in 140 characters.
3. **Callout (`preview:`, `PREVIEWS.md`): all the conclusions**, so the reader never has to open the post. Only what
   the post says; failures stay failures.
4. **The post: conclusions first, then the rundown, then the details.** The first 2 to 4 sentences say what I did,
   why and what I found, with the one line of context a newcomer needs. Then each test or step and what came out,
   boom, boom, boom. Then details under plain headings, each starting with its point. Logs, full tables and tuning get
   folded or go on a notes page. No closing moral or wrap-up: when the information runs out, the post ends. Never
   point back at the card or the description.

## Voice

Aaron talking to a friend on the phone: what he did, what he learned, what the friend should take from it. Casual,
direct, tidied.

- First person. Aaron is the narrator even when agents did the work; credit them plainly.
- Short sentences, contractions, plain words. "Honestly", "pretty", "so" and "I think" are fine.
- No em dashes, few commas, no semicolons, no stacked parentheses, not many colons. Straight quotes.
- Explain every term a newcomer won't know the first time, or cut it. Keep the numbers that change the takeaway.
- Humor as a trailing aside, self-deprecation said plainly.
- Never: the two-sentence contrast flip ("I did X. It was actually Y."), cheekiness, telling the reader how to read
  it, hype words and stock phrases, emoji, exclamation marks, chronicler disclaimers (one italic credit line at the
  end is enough).

His own sentences, for the tone:

> My agent spent 40 hours to save me 15 minutes and I didn't even need to tell it thank you.

> I need to stop prompting when I'm tired.

**Every new post is Aaron's voice, as if he wrote it himself, whichever agent writes it** (Aaron, 28 Dec 2026: "It
should be written from my perspective and my voice, as if I wrote it myself. That's what all the blogs should be.").
"I" is never the agent. An agent's part gets one plain sentence, never its own comments on its work or its own pieces
picked out. A new post never carries `voice:`; `voice: "claude"` stays on the older posts Claude tells (Echo and the
film making-ofs). A notes page an agent wrote as "I" still carries `voice: "claude"` or `voice: "astra"`.

**A post about something he made introduces that thing first**: what it is, big, with a picture and a link that open
it, then what he was testing and why, then the details. The text never leans on a caption the reader may skip.

## Length

As short as the content allows; counts are the main read only. Update: under 200 words. Post: 300 to 700. Deep dive:
up to about 1,200, the rest folded or on a notes page.

Fold with a plain `<details><summary>What's inside</summary>`, a blank line after the summary line and before
`</details>`. A making-of far past the deep-dive tier splits: the short post stays at its URL, the full story moves
intact to `src/content/notes/<slug>.md` (`/ledger/<slug>/notes/`), linked in plain words.

## Media

Every post has media, and the post "technology" (synced videos, sliders, calculators, players, games) stays and
leads. Put each where it answers a question.

- Use a component from `docs/COMPONENTS.md` before building something new.
- Pictures: WebP under `public/media/<slug>/`, sized for the page.
- No `style=`: a post wears `prose.css`'s classes: `fill`, `framed`, `soft`, `square`, `centered`, `max-720` /
  `max-560` / `max-540`, `pixelated`, `embed`, `flush`, `tile`, `small-print`, and the grids `gallery`,
  `gallery-280`, `gallery-200`, `gallery-150`, `gallery-110`.
- Video and audio: `npm run media:push`, commit with `src/data/media-manifest.json` (`docs/MEDIA.md`).
- Full-size originals go to the studio library (`studio push blog-posts <folder> --agent <you>`).
- Nothing violent or gory in a card.

Link Aaron's other posts and projects wherever they give context, by site path (`/ledger/<slug>/`, `/projects/`).

## Never publish

The repo and every post are public. Never in a post, notes page, card, caption, alt text or filename: Aaron's day job
or employer, his plans to move or work abroad, his money (test costs are fine), credentials or private links, his
private chats, a character's private backstory. Never link an unlisted post or the film posts' hidden pages. The
exact names are in the agent kit's blog-post skill; `npm run check` holds their hashes.

## Frontmatter

Start with `npm run new-post "Title"`. `topic` is required, one of `src/data/taxonomy.js`'s; `project` only when the
post really is part of one. No `status`, `tags` or `series`. `draft: true` means not built at all; `unlisted: true`
builds but shows in no list. Never use one for the other. The icon is `public/media/icons/<id>.webp` by convention.
A notes page's frontmatter is `post`, `title`, `summary` (plus `voice` when Claude or Astra wrote it as "I").

## Credits

One quiet line under the description so Aaron sees where a post came from, how much work went in and who to ask for
a change: the least that tells him that (Aaron, 25 Nov 2026). Rules: `src/schemas/credits.js`.

```yaml
credits:
  owner: "Gages"               # who had the idea: Aaron, or the agent that picked it (Gages, Duet, Claude routine)
  worker: "Opus 5.5 fleet"     # model and effort of who did the work; "fleet", "Anthropic fleet", "Mixed fleet"
  orchestrator: "Fable 5.2"    # only if one agent ran the others
  writer: "Sonnet 5.5"         # only if not the worker
  cost: 35                     # API-equivalent dollars, only if measured (cc_project.py report-self --post); never guessed
```

Count only the work for this post. A later change adds its cost. Never a session id, link, account, email or another
person.

## Before it goes out

Every post waits for Aaron's OK in his own words; keep `draft: true` and show him. A request to post or publish it,
in any words ("post it", "once you are done posting the blog", "put it on the site"), is that OK: publish once it
passes the checks. Only a request to write or draft waits. His one standing OK is the daily X experiment post (root
`CLAUDE.md`). When he says go: `draft: false`, build, push `main`, check `/version.json`, then
open the live post and its card.
