---
id: "AO-114"
title: "Ten AI image models tested on the same 26 prompts"
summary: "I had Claude run 26 test prompts through the ten image models on Higgsfield during a free week, each prompt aimed at one thing image models often get wrong."
date: 2026-12-09
topic: "art"
credits:
  owner: "Aaron"
  worker: "Opus 5.5 fleet"
  orchestrator: "Opus 5.5 xhigh"
  cost: 105
preview:
  verdict: "Flare passed 25 of 26"
  takeaway: "GPT Image 2.6 Flare got the tested thing right on 25 of 26 prompts and failed none. Seedream 4.5 got 9 right and failed 5."
  points:
    - "Nano Banana Pro made the nicest pictures on average. Higgsfield's Auto mode most likely picked it for every prompt."
    - "The hardest tests: glass refraction and real pixel art (3 of 10 passed each) and a five-step infographic (5 of 10)."
    - "Counting is close to solved: only FLUX.2 Pro miscounted seven apples. Two models gave a pianist two of the same hand."
  image: "/media/previews/ten-ai-image-models-tested-on-the-same-26-prompts.webp"
  alt: "A glass of red wine on a black table with a city skyline bent through the glass"
---

My Higgsfield plan came with a week of free image generation on ten AI image models. So I had Claude run the same 26 test prompts through all ten, each prompt aimed at one thing image models often get wrong, and had another Claude agent check every picture strictly. **GPT Image 2.6 Flare got the tested thing right on 25 of 26 prompts and never failed one. Seedream 4.5 got it right on 9.** Nano Banana Pro made the nicest-looking pictures, and Higgsfield's own Auto mode seems to send everything to it.

- **GPT Image 2.6 Flare is the safe pick.** 25 passes, 1 partly, 0 fails. Its sibling GPT Image 2.6 Sunburst made the picture Claude would show you most often, on 8 of 26 prompts.
- **Nano Banana Pro makes the nicest pictures.** It scored 4.5 out of 5 for picture quality on average, the highest of the ten. Higgsfield's Auto mode made all 26 of its pictures at Nano Banana Pro's exact pixel sizes, so it most likely sends everything there.
- **Counting is close to solved.** Nine of ten drew exactly seven apples. FLUX.2 Pro drew five.
- **Short text is solved. Long text isn't.** All nine models that drew a nine-word cafe sign got every word right. On a five-step infographic, only five models got the steps and the words right. Nano Banana Pro spelled the title COOFFEE.
- **Glass and pixel art are the hard ones.** Only 3 of 10 bent a city skyline through a glass of wine believably, and only 3 drew real pixel art instead of a painting with a pixel filter on top.
- **Hands are better than their reputation.** Most models hid a few of the pianist's fingers instead of drawing all ten, but only two drew broken hands. Both gave the pianist two copies of the same hand.
- **Seedream 4.5 is the one to skip.** It failed five tests, more than any other model.

## Judge them yourself

Each row is one prompt, one picture per model. Press Judge blind to hide the names, pick your favourite, then Reveal. Claude's pick is marked, and each caption says whether the model got the tested thing right.

<ao-blind aspect="3/4">
<div data-row="A city skyline seen through a glass of red wine">
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-nbp.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-nbp.webp" alt="A city skyline seen through a glass of red wine, by Nano Banana Pro" loading="lazy"><figcaption><b>Nano Banana Pro</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-nb.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-nb.webp" alt="A city skyline seen through a glass of red wine, by Nano Banana" loading="lazy"><figcaption><b>Nano Banana</b><span class="ao-meta">failed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-sd5pro.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-sd5pro.webp" alt="A city skyline seen through a glass of red wine, by Seedream 5.0 Pro" loading="lazy"><figcaption><b>Seedream 5.0 Pro</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-sd5lite.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-sd5lite.webp" alt="A city skyline seen through a glass of red wine, by Seedream 5.0 lite" loading="lazy"><figcaption><b>Seedream 5.0 lite</b><span class="ao-meta">failed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-sd45.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-sd45.webp" alt="A city skyline seen through a glass of red wine, by Seedream 4.5" loading="lazy"><figcaption><b>Seedream 4.5</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-flux2pro.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-flux2pro.webp" alt="A city skyline seen through a glass of red wine, by FLUX.2 Pro" loading="lazy"><figcaption><b>FLUX.2 Pro</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-gptflare.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-gptflare.webp" alt="A city skyline seen through a glass of red wine, by GPT Image 2.6 Flare" loading="lazy"><figcaption><b>GPT Image 2.6 Flare</b><span class="ao-meta">passed</span></figcaption></figure>
<figure data-verdict="Claude's pick"><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-gptsun.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-gptsun.webp" alt="A city skyline seen through a glass of red wine, by GPT Image 2.6 Sunburst" loading="lazy"><figcaption><b>GPT Image 2.6 Sunburst</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-kling4.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-kling4.webp" alt="A city skyline seen through a glass of red wine, by Kling Image 4.0" loading="lazy"><figcaption><b>Kling Image 4.0</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-auto.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p14-auto.webp" alt="A city skyline seen through a glass of red wine, by Higgsfield Auto" loading="lazy"><figcaption><b>Higgsfield Auto</b><span class="ao-meta">passed</span></figcaption></figure>
</div>
<div data-row="A night market in the rain, as a thick oil painting">
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-nbp.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-nbp.webp" alt="A night market in the rain, as a thick oil painting, by Nano Banana Pro" loading="lazy"><figcaption><b>Nano Banana Pro</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-nb.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-nb.webp" alt="A night market in the rain, as a thick oil painting, by Nano Banana" loading="lazy"><figcaption><b>Nano Banana</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-sd5pro.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-sd5pro.webp" alt="A night market in the rain, as a thick oil painting, by Seedream 5.0 Pro" loading="lazy"><figcaption><b>Seedream 5.0 Pro</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-sd5lite.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-sd5lite.webp" alt="A night market in the rain, as a thick oil painting, by Seedream 5.0 lite" loading="lazy"><figcaption><b>Seedream 5.0 lite</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-sd45.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-sd45.webp" alt="A night market in the rain, as a thick oil painting, by Seedream 4.5" loading="lazy"><figcaption><b>Seedream 4.5</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-flux2pro.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-flux2pro.webp" alt="A night market in the rain, as a thick oil painting, by FLUX.2 Pro" loading="lazy"><figcaption><b>FLUX.2 Pro</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-gptflare.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-gptflare.webp" alt="A night market in the rain, as a thick oil painting, by GPT Image 2.6 Flare" loading="lazy"><figcaption><b>GPT Image 2.6 Flare</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-gptsun.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-gptsun.webp" alt="A night market in the rain, as a thick oil painting, by GPT Image 2.6 Sunburst" loading="lazy"><figcaption><b>GPT Image 2.6 Sunburst</b><span class="ao-meta">passed</span></figcaption></figure>
<figure data-verdict="Claude's pick"><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-kling4.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-kling4.webp" alt="A night market in the rain, as a thick oil painting, by Kling Image 4.0" loading="lazy"><figcaption><b>Kling Image 4.0</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-auto.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p08-auto.webp" alt="A night market in the rain, as a thick oil painting, by Higgsfield Auto" loading="lazy"><figcaption><b>Higgsfield Auto</b><span class="ao-meta">passed</span></figcaption></figure>
</div>
</ao-blind>

<ao-blind aspect="16/9">
<div data-row="Exactly seven red apples in a row">
<figure data-verdict="Claude's pick"><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-nbp.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-nbp.webp" alt="Exactly seven red apples in a row, by Nano Banana Pro" loading="lazy"><figcaption><b>Nano Banana Pro</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-nb.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-nb.webp" alt="Exactly seven red apples in a row, by Nano Banana" loading="lazy"><figcaption><b>Nano Banana</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-sd5pro.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-sd5pro.webp" alt="Exactly seven red apples in a row, by Seedream 5.0 Pro" loading="lazy"><figcaption><b>Seedream 5.0 Pro</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-sd5lite.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-sd5lite.webp" alt="Exactly seven red apples in a row, by Seedream 5.0 lite" loading="lazy"><figcaption><b>Seedream 5.0 lite</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-sd45.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-sd45.webp" alt="Exactly seven red apples in a row, by Seedream 4.5" loading="lazy"><figcaption><b>Seedream 4.5</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-flux2pro.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-flux2pro.webp" alt="Exactly seven red apples in a row, by FLUX.2 Pro" loading="lazy"><figcaption><b>FLUX.2 Pro</b><span class="ao-meta">failed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-gptflare.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-gptflare.webp" alt="Exactly seven red apples in a row, by GPT Image 2.6 Flare" loading="lazy"><figcaption><b>GPT Image 2.6 Flare</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-gptsun.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-gptsun.webp" alt="Exactly seven red apples in a row, by GPT Image 2.6 Sunburst" loading="lazy"><figcaption><b>GPT Image 2.6 Sunburst</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-kling4.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-kling4.webp" alt="Exactly seven red apples in a row, by Kling Image 4.0" loading="lazy"><figcaption><b>Kling Image 4.0</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-auto.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p05-auto.webp" alt="Exactly seven red apples in a row, by Higgsfield Auto" loading="lazy"><figcaption><b>Higgsfield Auto</b><span class="ao-meta">passed</span></figcaption></figure>
</div>
<div data-row="A three-panel comic: a cat, a full bowl, the floor">
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-nbp.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-nbp.webp" alt="A three-panel comic: a cat, a full bowl, the floor, by Nano Banana Pro" loading="lazy"><figcaption><b>Nano Banana Pro</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-nb.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-nb.webp" alt="A three-panel comic: a cat, a full bowl, the floor, by Nano Banana" loading="lazy"><figcaption><b>Nano Banana</b><span class="ao-meta">failed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-sd5pro.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-sd5pro.webp" alt="A three-panel comic: a cat, a full bowl, the floor, by Seedream 5.0 Pro" loading="lazy"><figcaption><b>Seedream 5.0 Pro</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-sd5lite.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-sd5lite.webp" alt="A three-panel comic: a cat, a full bowl, the floor, by Seedream 5.0 lite" loading="lazy"><figcaption><b>Seedream 5.0 lite</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-sd45.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-sd45.webp" alt="A three-panel comic: a cat, a full bowl, the floor, by Seedream 4.5" loading="lazy"><figcaption><b>Seedream 4.5</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-flux2pro.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-flux2pro.webp" alt="A three-panel comic: a cat, a full bowl, the floor, by FLUX.2 Pro" loading="lazy"><figcaption><b>FLUX.2 Pro</b><span class="ao-meta">partly</span></figcaption></figure>
<figure data-verdict="Claude's pick"><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-gptflare.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-gptflare.webp" alt="A three-panel comic: a cat, a full bowl, the floor, by GPT Image 2.6 Flare" loading="lazy"><figcaption><b>GPT Image 2.6 Flare</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-gptsun.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-gptsun.webp" alt="A three-panel comic: a cat, a full bowl, the floor, by GPT Image 2.6 Sunburst" loading="lazy"><figcaption><b>GPT Image 2.6 Sunburst</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-kling4.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-kling4.webp" alt="A three-panel comic: a cat, a full bowl, the floor, by Kling Image 4.0" loading="lazy"><figcaption><b>Kling Image 4.0</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-auto.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p20-auto.webp" alt="A three-panel comic: a cat, a full bowl, the floor, by Higgsfield Auto" loading="lazy"><figcaption><b>Higgsfield Auto</b><span class="ao-meta">passed</span></figcaption></figure>
</div>
</ao-blind>

<ao-blind aspect="1/1">
<div data-row="A wizard's tower as 16-bit pixel art">
<figure data-verdict="Claude's pick"><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-nbp.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-nbp.webp" alt="A wizard's tower as 16-bit pixel art, by Nano Banana Pro" loading="lazy"><figcaption><b>Nano Banana Pro</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-nb.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-nb.webp" alt="A wizard's tower as 16-bit pixel art, by Nano Banana" loading="lazy"><figcaption><b>Nano Banana</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-sd5pro.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-sd5pro.webp" alt="A wizard's tower as 16-bit pixel art, by Seedream 5.0 Pro" loading="lazy"><figcaption><b>Seedream 5.0 Pro</b><span class="ao-meta">failed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-sd5lite.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-sd5lite.webp" alt="A wizard's tower as 16-bit pixel art, by Seedream 5.0 lite" loading="lazy"><figcaption><b>Seedream 5.0 lite</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-sd45.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-sd45.webp" alt="A wizard's tower as 16-bit pixel art, by Seedream 4.5" loading="lazy"><figcaption><b>Seedream 4.5</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-flux2pro.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-flux2pro.webp" alt="A wizard's tower as 16-bit pixel art, by FLUX.2 Pro" loading="lazy"><figcaption><b>FLUX.2 Pro</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-gptflare.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-gptflare.webp" alt="A wizard's tower as 16-bit pixel art, by GPT Image 2.6 Flare" loading="lazy"><figcaption><b>GPT Image 2.6 Flare</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-gptsun.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-gptsun.webp" alt="A wizard's tower as 16-bit pixel art, by GPT Image 2.6 Sunburst" loading="lazy"><figcaption><b>GPT Image 2.6 Sunburst</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-kling4.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-kling4.webp" alt="A wizard's tower as 16-bit pixel art, by Kling Image 4.0" loading="lazy"><figcaption><b>Kling Image 4.0</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-auto.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p15-auto.webp" alt="A wizard's tower as 16-bit pixel art, by Higgsfield Auto" loading="lazy"><figcaption><b>Higgsfield Auto</b><span class="ao-meta">passed</span></figcaption></figure>
</div>
</ao-blind>

<ao-blind aspect="2/3">
<div data-row="An infographic: how coffee gets to your cup, in five steps">
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-nbp.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-nbp.webp" alt="An infographic: how coffee gets to your cup, in five steps, by Nano Banana Pro" loading="lazy"><figcaption><b>Nano Banana Pro</b><span class="ao-meta">failed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-nb.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-nb.webp" alt="An infographic: how coffee gets to your cup, in five steps, by Nano Banana" loading="lazy"><figcaption><b>Nano Banana</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-sd5pro.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-sd5pro.webp" alt="An infographic: how coffee gets to your cup, in five steps, by Seedream 5.0 Pro" loading="lazy"><figcaption><b>Seedream 5.0 Pro</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-sd5lite.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-sd5lite.webp" alt="An infographic: how coffee gets to your cup, in five steps, by Seedream 5.0 lite" loading="lazy"><figcaption><b>Seedream 5.0 lite</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-sd45.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-sd45.webp" alt="An infographic: how coffee gets to your cup, in five steps, by Seedream 4.5" loading="lazy"><figcaption><b>Seedream 4.5</b><span class="ao-meta">partly</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-flux2pro.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-flux2pro.webp" alt="An infographic: how coffee gets to your cup, in five steps, by FLUX.2 Pro" loading="lazy"><figcaption><b>FLUX.2 Pro</b><span class="ao-meta">failed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-gptflare.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-gptflare.webp" alt="An infographic: how coffee gets to your cup, in five steps, by GPT Image 2.6 Flare" loading="lazy"><figcaption><b>GPT Image 2.6 Flare</b><span class="ao-meta">passed</span></figcaption></figure>
<figure data-verdict="Claude's pick"><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-gptsun.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-gptsun.webp" alt="An infographic: how coffee gets to your cup, in five steps, by GPT Image 2.6 Sunburst" loading="lazy"><figcaption><b>GPT Image 2.6 Sunburst</b><span class="ao-meta">passed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-kling4.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-kling4.webp" alt="An infographic: how coffee gets to your cup, in five steps, by Kling Image 4.0" loading="lazy"><figcaption><b>Kling Image 4.0</b><span class="ao-meta">failed</span></figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-auto.webp" data-full="/media/ten-ai-image-models-tested-on-the-same-26-prompts/e01-p18-auto.webp" alt="An infographic: how coffee gets to your cup, in five steps, by Higgsfield Auto" loading="lazy"><figcaption><b>Higgsfield Auto</b><span class="ao-meta">failed</span></figcaption></figure>
</div>
</ao-blind>

## The scoreboard

Each model got one try at each prompt. A pass means it got the one thing that prompt tests right. Picture quality is Claude's score out of 5 for the picture as a picture.

| Model | Passed | Partly | Failed | Picture quality | Claude's pick |
|---|---|---|---|---|---|
| GPT Image 2.6 Flare | 25 | 1 | 0 | 4.2 | 3 |
| GPT Image 2.6 Sunburst | 23 | 1 | 1 | 4.3 | 8 |
| Nano Banana Pro | 22 | 3 | 1 | 4.5 | 6 |
| Higgsfield Auto | 21 | 4 | 1 | 4.2 | 6 |
| Seedream 5.0 Pro | 20 | 4 | 1 | 4.0 | 1 |
| Seedream 5.0 lite | 19 | 5 | 2 | 3.5 | 0 |
| Kling Image 4.0 | 17 | 7 | 1 | 3.8 | 1 |
| Nano Banana | 15 | 9 | 2 | 3.3 | 0 |
| FLUX.2 Pro | 15 | 8 | 3 | 3.8 | 1 |
| Seedream 4.5 | 9 | 12 | 5 | 3.2 | 0 |

Sunburst and Kling each have 25 prompts, not 26. Seedream 5.0 Pro refused the cafe sign as unsafe, I think because it says "no shirt". One Sunburst and one Kling picture never came back, and they're being made again now.

## The failures worth seeing

<div class="gallery-280">
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/fail-cooffee.webp" alt="An infographic banner that reads HOW COOFFEE GETS TO YOUR CUP" loading="lazy"><figcaption>Nano Banana Pro, asked for "How Coffee Gets to Your Cup"</figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/fail-anime-title.webp" alt="The corner of an anime picture with a made-up show name and a caption that reads Anime Title" loading="lazy"><figcaption>Nano Banana Pro captioned its anime picture "Anime Title"</figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/fail-upside-down-city.webp" alt="A glass of red wine with an upside-down city floating in a clear layer on top of the wine" loading="lazy"><figcaption>Kling Image 4.0 floated an upside-down city on top of the wine</figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/fail-three-ears.webp" alt="A watercolor of a bear and a rabbit under an umbrella, the rabbit with two upright ears and a third floppy one" loading="lazy"><figcaption>Seedream 5.0 lite gave the rabbit three ears</figcaption></figure>
<figure><img src="/media/ten-ai-image-models-tested-on-the-same-26-prompts/fail-fang-eyes.webp" alt="A macro photo of a jumping spider whose green fangs have round eye-like spots on them" loading="lazy"><figcaption>Seedream 4.5 put eyes on a spider's fangs</figcaption></figure>
</div>

Two models also gave an oil lamp in an old kitchen an electric power cord, and Nano Banana painted Mars with Jupiter's stripes.

## How I ran it

The free images only worked on Higgsfield's website, one picture per job and two jobs at a time. So my agents wrote a script that runs in a tab of my browser and keeps both slots busy around the clock. Claude downloads every result and files it by prompt and model. It's the same idea as my [candy machine](/ledger/candy-machine/), and a bigger version of [the morning job that picks between three image models](/ledger/daily-candy/).

A separate Claude agent graded every picture. It opened each one, zoomed into crops to count fingers and apples, and read every sign letter by letter. It marked pass, partly or fail only on the thing the prompt tests, and noted everything else. I checked the failures shown here myself.

This is one try per model per prompt, so a single bad roll counts against a model. A second try of every prompt is in the queue. I'll add it here when it's done.

<details><summary>All 26 prompts and how many of the ten passed each</summary>

| Prompt tests | Passed | Partly | Failed |
|---|---|---|---|
| Mood and light in a photo-real kitchen | 7 | 3 | 0 |
| Skin of a 70-year-old | 9 | 1 | 0 |
| A pianist's hands, all ten fingers | 1 | 7 | 2 |
| A nine-word sign, word for word | 7 | 2 | 0 |
| Exactly seven apples | 9 | 0 | 1 |
| Cube on a sphere, cone left, cylinder behind | 10 | 0 | 0 |
| Anime style | 9 | 1 | 0 |
| Thick oil paint | 7 | 3 | 0 |
| A product photo of a mug | 8 | 1 | 1 |
| A library in a forest, with people for scale | 8 | 2 | 0 |
| Ramen from straight above | 7 | 3 | 0 |
| Fox fur and frost | 7 | 1 | 1 |
| One man in red in a crowd of hundreds | 6 | 4 | 0 |
| A skyline through a wine glass | 3 | 5 | 2 |
| 16-bit pixel art | 3 | 6 | 1 |
| An isometric 3D island | 7 | 1 | 2 |
| A children's book watercolor | 9 | 1 | 0 |
| A five-step infographic | 5 | 1 | 4 |
| A logo with the bakery's name | 9 | 0 | 1 |
| A three-panel cat comic | 6 | 3 | 1 |
| A neon alley at night | 10 | 0 | 0 |
| A giant turtle carrying a village | 9 | 1 | 0 |
| A spider's eyes in macro | 7 | 2 | 1 |
| A piano on a lake with a cloud staircase | 5 | 5 | 0 |
| A Mars travel poster, word for word | 9 | 1 | 0 |
| Five faces around a campfire | 9 | 0 | 0 |

</details>
