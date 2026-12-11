---
id: "AO-115"
title: "What a week of unlimited AI images on Higgsfield really allows"
summary: "My Higgsfield plan came with seven days of unlimited AI images. I had Claude keep it busy around the clock with a script in my browser and measured what unlimited means in practice."
date: 2026-12-09
topic: "agents"
credits:
  owner: "Aaron"
  worker: "Opus 5.5 fleet"
  orchestrator: "Opus 5.5 xhigh"
preview:
  verdict: "About 60 images an hour"
  takeaway: "Unlimited means two free jobs at a time, one picture each, on the website only. That works out to about 60 pictures an hour, around 1,400 a day."
  points:
    - "The long pauses were my own minimized browser window, not a limit. One screenshot restarted it within 18 seconds."
    - "A third job gets a silent refusal. Before my script checked for it, about 2 of every 3 clicks were lost."
    - "Character reference images still count as free, so the week can draw my own characters from their sheets."
  image: "/media/previews/what-a-week-of-unlimited-ai-images-on-higgsfield-really-allows.webp"
  alt: "Jefrie, a small masked girl with a huge grin, a red cape and a long spiked tail, sitting on sandbags in the rain"
---

My Higgsfield plan came with a week of unlimited images on ten AI image models. I had Claude keep it busy around the clock with a small script in a browser tab, and measured what unlimited actually means. **It means two free jobs at a time, one picture each, on the website only. That comes to about 60 pictures an hour.** The two things that cost me the most pictures were both on my side.

<figure><img class="centered soft" src="/media/what-a-week-of-unlimited-ai-images-on-higgsfield-really-allows/higgsfield-plan-card.webp" alt="Higgsfield's plan card: 129 dollars a month billed yearly, 3,000 credits a month, unlimited for 7 days on Nano Banana Pro, Seedream 5.0 Pro, GPT Image 2.6, Nano Banana, Kling Image 4.0, Seedream 4.5, Seedream 5.0 Lite and Flux.2 Pro, and free generations of Happy Wan, Higgsfield Genjutsu and Soul V2 and Cinema" width="352" height="855"><figcaption>The plan I picked when I upgraded. I got it at about 65% off, so I pay about $45 a month. The seven days of unlimited models came with it.</figcaption></figure>

- **Website only.** The same models through Higgsfield's API, command line or MCP server don't get the free mode. It only works by pressing the button on higgsfield.ai, so the script runs in my own browser.
- **One switch per model.** Each model has an Unlimited switch next to the prompt, and it's off every time you change models. With it on, the button reads UNLIMITED instead of a credit price. The script never presses the button unless it says exactly that.
- **One picture per job.** Asking for 2 to 4 pictures at once, 4K on Nano Banana Pro, or High quality on GPT Image 2.6 turns the switch off. 2K is free.
- **Two at a time.** A third job is refused with an HTTP 429 that says the limit is 2. At about two minutes a job that's around 60 pictures an hour, roughly 1,400 a day.
- **Character references are still free.** I saved my characters as Higgsfield "Elements" from their reference sheets. Mentioning one in the prompt kept the button on UNLIMITED.

<figure><img src="/media/what-a-week-of-unlimited-ai-images-on-higgsfield-really-allows/prompt-bar-unlimited.webp" alt="Higgsfield's prompt bar with a character mention, the Unlimited switch on and a button that reads UNLIMITED"><figcaption>A prompt that mentions my character Jefrie, with the Unlimited switch on. The button says UNLIMITED, not a price.</figcaption></figure>

## The minimized window

The script ran in its own Chrome window, and that window was minimized. It would make about 20 pictures, then the Unlimited switch vanished for 30 to 60 minutes. I first wrote that down as a Higgsfield cooldown. Then I tested it. With nothing touching the tab there were no new jobs for 45 minutes. One screenshot, and the next job started 18 seconds later.

Chrome stops drawing a minimized page, and this site doesn't bring the switch back until the page is drawn. Every "cooldown" had ended right when an agent looked at the tab. The fix was to tell the page it's visible and run its waiting animation frames on the script's own clock. That ended the long pauses, but it still stalled once more for 21 minutes that afternoon. Now the script reloads the page itself after 8 minutes without a job, and Claude gets woken if it sits idle for 20.

<ao-bars unit="pictures">
<table><thead><tr><th>Hour (UTC)</th><th>Pictures made</th></tr></thead>
<tbody><tr><td>07:00</td><td>57</td></tr><tr><td>08:00</td><td>25</td></tr><tr><td>09:00</td><td>15</td></tr><tr><td>10:00</td><td>23</td></tr><tr><td>11:00</td><td>47</td></tr><tr><td>12:00</td><td>63</td></tr><tr><td>13:00</td><td>55</td></tr><tr><td>14:00</td><td>57</td></tr></tbody></table>
<figcaption><b>Pictures made per hour on 9 December. The window-is-visible fix went in at 11:40.</b></figcaption>
</ao-bars>

## The refusal nobody saw

When a third job was refused, the hidden page showed no message, so the script counted it as sent. Between 11:36 and 12:18 it thought it had sent 175 jobs. Higgsfield made 65. Now the script reads Higgsfield's own answer to every job and only moves on when the job exists, and a second script checks Higgsfield's job list for anything still missing and sends it again.

## What it's making

The first results are [ten image models tested on the same 26 prompts](/ledger/ten-ai-image-models-tested-on-the-same-26-prompts/). Next come prompt technique tests in the style of my [candy machine](/ledger/candy-machine/), and lots of my own characters drawn from their sheets.

<figure><img src="/media/what-a-week-of-unlimited-ai-images-on-higgsfield-really-allows/jefrie-from-her-sheet.webp" alt="Jefrie, a small masked girl with a huge grin, a red cape and a long spiked tail, sitting on sandbags in the rain" loading="lazy"><figcaption>Jefrie, drawn free by GPT Image 2.6 Flare from her reference sheet.</figcaption></figure>
