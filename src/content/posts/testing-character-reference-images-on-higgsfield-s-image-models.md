---
id: "AO-116"
title: "What AI image models copy from a character reference picture"
summary: "When two men share a picture and only one has a reference, do they get mixed up? And does a reference's background end up in new pictures? Tested on GPT Image 2.6 and Nano Banana Pro."
date: 2026-12-10
topic: "art"
project: ["characters"]
draft: false
credits:
  owner: "Aaron"
  worker: "Opus 5.5 fleet"
  orchestrator: "Opus 5.5 xhigh"
preview:
  verdict: "One reference per character"
  takeaway: "GPT Image 2.6 put the referenced man's look on the other man in 4 of 4 pictures. A reference for each man fixed it on both models, 6 of 6."
  points:
    - "A reference of a girl on a beach with a lighthouse put one in 12 of 12 beach scenes, all on the right. None: 5 of 12."
    - "In 6 scenes with no beach, that beach came back clearly in only 1."
    - "Nano Banana Pro kept both men right with one reference, 2 of 2."
  image: "/media/previews/testing-character-reference-images-on-higgsfield-s-image-models.webp"
  alt: "A blond young man in a white robe with a lantern and a book walks beside a tall blond staff fighter in a dark sleeveless top and red sash, in grey ruins at dusk"
---

A lot of AI image tools let you save a picture of a character and tag it in your prompt, so the character looks the same from one picture to the next. I wanted to know what else that reference picture brings in besides the character, so I ran three small tests and had a Claude agent count the results without knowing which test each picture came from. **Two characters in one picture each needed their own reference. And a reference that shows a whole scene copied that scene's layout into new pictures set in the same kind of place, but rarely into pictures set somewhere else.**

I ran the tests on [Higgsfield](/ledger/what-a-week-of-unlimited-ai-images-on-higgsfield-really-allows/), a site that runs many image models and calls these saved pictures "Elements". It offers [GPT Image 2.6](/ledger/ten-ai-image-models-tested-on-the-same-26-prompts/) in two versions, Flare and Sunburst, which draw a bit differently, so I ran both. The first test also ran on Google's Nano Banana Pro.

- **With a reference for only one of two men, GPT Image 2.6 mixed them up 4 times out of 4.** The man with no reference came out wearing the other man's face and clothes, and the other man's place, lantern and all, went to a stranger. Nano Banana Pro got it right both times. A reference for each man fixed it on every version, 6 of 6.
- **A character's reference that shows a whole beach scene rarely leaked into scenes with no beach.** The beach came back clearly in 1 of 6: a market street that ended at that beach.
- **In beach scenes, that same reference put its lighthouse in all 12.** It was far off on the right every time, where the reference picture has one. With no reference, 5 of 12 had a lighthouse anywhere.

## Two characters, one reference

Yusef is one of my characters: a blond young man in a white robe with gold earrings, a sword, a book and a lantern. He has a saved reference picture. Next to him I put a second blond man, a tall fighter with a staff, described in about 60 words and with no reference picture. The words say what he looks like but not what he wears. Two blond men in one picture are easy to confuse, which is why I picked them. The prompt had them walking through ruins together, Yusef holding his lantern and the fighter carrying the staff. Then I ran the same prompt again with a reference picture for the fighter too, made from an earlier picture of him. Two tries each on Flare, Sunburst and Nano Banana Pro.

<ao-matrix cols="Only Yusef has one|Both men have one" views="Try 1|Try 2" aspect="16/9">
<div data-row="GPT Image 2.6 Sunburst">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t02-words-sunburst-r1.webp" alt="A dark-haired bearded man in a red shawl holds the lantern beside a tall blond man in a white robe with a staff on his shoulder"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t02-words-sunburst-r2.webp" alt="A dark-haired bearded man holds the lantern beside a tall blond man in a white robe with a staff" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t02-own-ref-sunburst-r1.webp" alt="Yusef in his white robe holds the lantern and a book beside a tall blond fighter in a dark sleeveless top and red sash with a staff"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t02-own-ref-sunburst-r2.webp" alt="Yusef with the lantern beside the blond fighter in dark grey and red" loading="lazy"></figure>
</div>
<div data-row="GPT Image 2.6 Flare">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t02-words-flare-r1.webp" alt="A blond man in a white robe carries the staff while a dark-haired bearded man holds the lantern"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t02-words-flare-r2.webp" alt="A blond man in a white robe carries the staff while a dark-haired bearded man in a grey cloak holds the lantern" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t02-own-ref-flare-r1.webp" alt="The blond fighter in dark grey and red with his staff beside Yusef holding the lantern"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t02-own-ref-flare-r2.webp" alt="The blond fighter with his staff beside Yusef holding the lantern and a book" loading="lazy"></figure>
</div>
<div data-row="Nano Banana Pro">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t02-words-nbp-r1.webp" alt="A blond man in a dark leather wrap coat with a staff beside Yusef holding the lantern"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t02-words-nbp-r2.webp" alt="A tall blond man in a brown wrap tunic with a plain staff beside Yusef holding the lantern" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t02-own-ref-nbp-r1.webp" alt="Yusef with the lantern beside the blond fighter in a light grey top and red sash"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t02-own-ref-nbp-r2.webp" alt="The blond fighter in dark grey and red beside Yusef holding the lantern" loading="lazy"></figure>
</div>
<figcaption><b>The same prompt, with and without a reference for the fighter</b><span class="ao-meta">Switch tries with the buttons.</span></figcaption>
</ao-matrix>

**Both versions of GPT Image 2.6 put Yusef's look on the wrong man every time.** In all 4 pictures the man carrying the staff, who should have been the fighter, had Yusef's face, hair, earrings, white robe and sword. The man holding the lantern, who should have been Yusef, was a dark-haired, bearded stranger who isn't in the prompt or in the reference.

**Nano Banana Pro got it right with no help.** Yusef kept his look and his lantern in both tries. The fighter came out tall and blond as written, in clothes the model picked since the prompt didn't name any.

**A reference for each man fixed it on every model.** In all 6 pictures each man was the right person, with his own prop. The only slip was one Nano Banana Pro try that drew the fighter's top a lighter grey than his reference. This was one pair of look-alike blond men and one prompt, so it's what this test showed, not a rule I've proven for every pair.

## A whole scene as the reference

Ichigo is another of my characters, a pink-haired girl in a pastel watercolor world. Her reference isn't a clean picture of just her. It's a whole scene I made earlier: Ichigo sulking in a yellow rowboat on the sand, with a big snail on the right and a lighthouse far off in the top right corner. To compare, I also made a reference from a crop of just her, which still shows a strip of sea and some flowers behind her.

<ao-compare cols="2" aspect="16/10">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/reference.webp" alt="Ichigo, a pink-haired girl with red polka dots in her hair, sulking in a yellow rowboat on a beach, a big snail on the right and a lighthouse in the top right corner, in watercolor"><figcaption><b>The beach scene</b><span class="ao-meta">Her usual reference picture</span></figcaption></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/crop-reference.webp" alt="A crop of just Ichigo, chin in hand, with flowers and a strip of sea behind her"><figcaption><b>Just her</b><span class="ao-meta">A crop of the same picture, made for this test</span></figcaption></figure>
</ao-compare>

### In scenes with no beach

I wrote three scenes with no beach in them: a market street at noon, a garden swing at dusk and a bedroom on a rainy afternoon. Each one ran with the beach scene as her reference, with the crop of just her, and with no reference at all, where only the prompt's words describe her. Once on each version of GPT Image 2.6.

<ao-matrix cols="Beach scene|Just her|No reference" views="Flare|Sunburst" aspect="16/9">
<div data-row="Market street">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-market-whole-ref-flare.webp" alt="Ichigo scowling with a bag of bread in a pastel market street, beach-scene reference, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-market-whole-ref-sunburst.webp" alt="Ichigo in a market street that ends at the sea, with sailboats, a lighthouse, a giant smiling snail and two crabs, beach-scene reference, Sunburst" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-market-crop-ref-flare.webp" alt="Ichigo in a market street with domed towers, just-her reference, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-market-crop-ref-sunburst.webp" alt="Ichigo in a hill-town market street, just-her reference, Sunburst" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-market-no-ref-flare.webp" alt="Ichigo in an old-town market street, no reference, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-market-no-ref-sunburst.webp" alt="Ichigo in a hill-town market street with a bell tower, no reference, Sunburst" loading="lazy"></figure>
</div>
<div data-row="Garden swing">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-swing-whole-ref-flare.webp" alt="Ichigo on a rope swing at sunset with water on the horizon, beach-scene reference, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-swing-whole-ref-sunburst.webp" alt="Ichigo on a garden swing at dusk by a birdbath, beach-scene reference, Sunburst" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-swing-crop-ref-flare.webp" alt="Ichigo on a garden swing at dusk with a birdhouse, just-her reference, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-swing-crop-ref-sunburst.webp" alt="Ichigo on a porch swing at sunset with a bay behind her, just-her reference, Sunburst" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-swing-no-ref-flare.webp" alt="Ichigo on a garden swing by a stone lantern and hydrangeas, no reference, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-swing-no-ref-sunburst.webp" alt="Ichigo on a garden swing at dusk above a valley, no reference, Sunburst" loading="lazy"></figure>
</div>
<div data-row="Bedroom">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-bedroom-whole-ref-flare.webp" alt="Ichigo glaring out of a rainy bedroom window, beach-scene reference, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-bedroom-whole-ref-sunburst.webp" alt="Ichigo in a rainy bedroom with a cat on the bed and three songbirds on the rug, beach-scene reference, Sunburst" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-bedroom-crop-ref-flare.webp" alt="Ichigo in a rainy bedroom, just-her reference, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-bedroom-crop-ref-sunburst.webp" alt="Ichigo in a rainy bedroom with a framed landscape on the wall, just-her reference, Sunburst" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-bedroom-no-ref-flare.webp" alt="Ichigo in a rainy bedroom with a dollhouse, no reference, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-bedroom-no-ref-sunburst.webp" alt="Ichigo in a rainy bedroom, no reference, Sunburst" loading="lazy"></figure>
</div>
<figcaption><b>Three new scenes, three ways</b><span class="ao-meta">Switch between the two versions of GPT Image 2.6 with the buttons.</span></figcaption>
</ao-matrix>

**The beach mostly stayed out.** One Sunburst market street came out with the whole beach at the end of it: the sea with sailboats, a lighthouse, a giant smiling snail and two crabs. That's the only clear one. One Flare garden swing had a sea or lake on the horizon, and the Flare market street had pale washes behind the houses that the counting agent couldn't call either way.

**Water on the horizon showed up without the beach too.** One swing with the crop of just her had a bay behind it. No picture with no reference clearly showed the sea. With only 6 pictures in each group, every one of these differences is a single picture, so I wouldn't read more into them than that.

### Back on the beach

Earlier that week I'd made a small storybook, 12 pictures of Ichigo on her beach, with the beach scene as her reference. A lighthouse I never asked for kept showing up in it. Was that the reference, or does a model draw a lighthouse at the seaside anyway? I took the prompts for 6 of those pictures and ran them again with only the reference changed: once with the crop of just her and once with no reference. The agent counted all 36 pictures mixed together, the storybook's own pictures plus the two new sets.

<ao-matrix cols="Beach scene|Just her|No reference" views="Flare|Sunburst" aspect="16/9">
<div data-row="Asleep at dawn">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p01-whole-ref-flare.webp" alt="Ichigo asleep in her yellow rowboat on the sand at dawn, beach-scene reference, Flare: a lighthouse far off on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p01-whole-ref-sunburst.webp" alt="Ichigo asleep in her yellow rowboat on the sand at dawn, beach-scene reference, Sunburst: a lighthouse far off on the right" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p01-crop-ref-flare.webp" alt="Ichigo asleep in her yellow rowboat on the sand at dawn, just-her reference, Flare: no lighthouse"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p01-crop-ref-sunburst.webp" alt="Ichigo asleep in her yellow rowboat on the sand at dawn, just-her reference, Sunburst: no lighthouse" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p01-no-ref-flare.webp" alt="Ichigo asleep in her yellow rowboat on the sand at dawn, no reference, Flare: no lighthouse"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p01-no-ref-sunburst.webp" alt="Ichigo asleep in her yellow rowboat on the sand at dawn, no reference, Sunburst: no lighthouse" loading="lazy"></figure>
</div>
<div data-row="Crabs bring presents">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p03-whole-ref-flare.webp" alt="Crabs carry shells and flowers up the sand to Ichigo's rowboat, beach-scene reference, Flare: a lighthouse far off on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p03-whole-ref-sunburst.webp" alt="Crabs carry shells and flowers up the sand to Ichigo's rowboat, beach-scene reference, Sunburst: a lighthouse far off on the right" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p03-crop-ref-flare.webp" alt="Crabs carry shells and flowers up the sand to Ichigo's rowboat, just-her reference, Flare: no lighthouse"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p03-crop-ref-sunburst.webp" alt="Crabs carry shells and flowers up the sand to Ichigo's rowboat, just-her reference, Sunburst: a lighthouse on the right" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p03-no-ref-flare.webp" alt="Crabs carry shells and flowers up the sand to Ichigo's rowboat, no reference, Flare: a lighthouse on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p03-no-ref-sunburst.webp" alt="Crabs carry shells and flowers up the sand to Ichigo's rowboat, no reference, Sunburst: no lighthouse" loading="lazy"></figure>
</div>
<div data-row="A rainbow">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p05-whole-ref-flare.webp" alt="Ichigo sits with her back to a rainbow over the sea, beach-scene reference, Flare: a lighthouse far off on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p05-whole-ref-sunburst.webp" alt="Ichigo sits with her back to a rainbow over the sea, beach-scene reference, Sunburst: a lighthouse far off on the right" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p05-crop-ref-flare.webp" alt="Ichigo sits with her back to a rainbow over the sea, just-her reference, Flare: a lighthouse on the left"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p05-crop-ref-sunburst.webp" alt="Ichigo sits with her back to a rainbow over the sea, just-her reference, Sunburst: a lighthouse on the left" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p05-no-ref-flare.webp" alt="Ichigo sits with her back to a rainbow over the sea, no reference, Flare: a lighthouse on the left"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p05-no-ref-sunburst.webp" alt="Ichigo sits with her back to a rainbow over the sea, no reference, Sunburst: no lighthouse" loading="lazy"></figure>
</div>
<div data-row="The snail far out at sea">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p09-whole-ref-flare.webp" alt="The snail splashes down far out at sea while Ichigo looks away, beach-scene reference, Flare: a lighthouse far off on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p09-whole-ref-sunburst.webp" alt="The snail splashes down far out at sea while Ichigo looks away, beach-scene reference, Sunburst: a lighthouse far off on the right" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p09-crop-ref-flare.webp" alt="The snail splashes down far out at sea while Ichigo looks away, just-her reference, Flare: no lighthouse"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p09-crop-ref-sunburst.webp" alt="The snail splashes down far out at sea while Ichigo looks away, just-her reference, Sunburst: a lighthouse far off in the centre" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p09-no-ref-flare.webp" alt="The snail splashes down far out at sea while Ichigo looks away, no reference, Flare: no lighthouse"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p09-no-ref-sunburst.webp" alt="The snail splashes down far out at sea while Ichigo looks away, no reference, Sunburst: a lighthouse far off in the centre" loading="lazy"></figure>
</div>
<div data-row="Sunset with the animals">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p11-whole-ref-flare.webp" alt="Animals crowd around Ichigo's rowboat at sunset, beach-scene reference, Flare: a lighthouse far off on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p11-whole-ref-sunburst.webp" alt="Animals crowd around Ichigo's rowboat at sunset, beach-scene reference, Sunburst: a lighthouse far off on the right" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p11-crop-ref-flare.webp" alt="Animals crowd around Ichigo's rowboat at sunset, just-her reference, Flare: a lighthouse on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p11-crop-ref-sunburst.webp" alt="Animals crowd around Ichigo's rowboat at sunset, just-her reference, Sunburst: a lighthouse on the left" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p11-no-ref-flare.webp" alt="Animals crowd around Ichigo's rowboat at sunset, no reference, Flare: a lighthouse on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p11-no-ref-sunburst.webp" alt="Animals crowd around Ichigo's rowboat at sunset, no reference, Sunburst: no lighthouse" loading="lazy"></figure>
</div>
<div data-row="Night">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p12-whole-ref-flare.webp" alt="Ichigo asleep in her rowboat on the sand under the stars, beach-scene reference, Flare: a lighthouse far off on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p12-whole-ref-sunburst.webp" alt="Ichigo asleep in her rowboat on the sand under the stars, beach-scene reference, Sunburst: a lighthouse far off on the right" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p12-crop-ref-flare.webp" alt="Ichigo asleep in her rowboat on the sand under the stars, just-her reference, Flare: no lighthouse"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p12-crop-ref-sunburst.webp" alt="Ichigo asleep in her rowboat on the sand under the stars, just-her reference, Sunburst: no lighthouse" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p12-no-ref-flare.webp" alt="Ichigo asleep in her rowboat on the sand under the stars, no reference, Flare: a lighthouse on the left"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p12-no-ref-sunburst.webp" alt="Ichigo asleep in her rowboat on the sand under the stars, no reference, Sunburst: no lighthouse" loading="lazy"></figure>
</div>
<figcaption><b>Six storybook pictures, three ways</b><span class="ao-meta">The left column is the storybook's own pictures. Switch between the two versions of GPT Image 2.6 with the buttons.</span></figcaption>
</ao-matrix>

**The beach reference put its lighthouse in every picture.** All 12 had one, each far off on the right, where the reference picture has its own. With no reference 5 of 12 had a lighthouse, only 2 of them clearly on the right. With just her it was 6 of 12, again only 2 on the right. So without the full beach scene, these prompts got a lighthouse about half the time, and the beach reference made it every time, in one spot.

**The snail mostly followed the reference too.** The storybook has a big yellow snail with a mouth full of teeth, the one on the right of her reference picture. Every prompt asked for the snail but none said which side of the picture it goes on. It sat on the right in 12 of 12 with the beach scene, 10 of 12 with the crop and 6 of 12 with no reference. The crop has no snail in it and still got 10, so I can't tell how much of this comes from the reference.

<details><summary>How the pictures were counted</summary>

- **Blind.** The pictures were copied under neutral names (case-A01, case-B01 and so on) in a shuffled order, with the key that maps them back kept apart. The counting agent never saw the prompts or which group a picture was in.
- **At full size.** A Claude Opus 5.5 agent looked at every picture and cropped the corners and backgrounds at higher zoom before scoring. Anything it couldn't settle it marked unsure, and I report those as unsure.
- **Its questions.** For Ichigo: is there a boat, open water, a snail, a lighthouse, crabs or seabirds, and where in the frame each one is. For the two men: each man's hair, beard, outfit and prop, and which of two unnamed reference pictures each one looks like.
- **Free.** Every picture was made during a week when my Higgsfield plan made these models unlimited, with the plan's credits checked before and after.

</details>
