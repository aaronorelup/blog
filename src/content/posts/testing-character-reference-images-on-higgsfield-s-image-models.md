---
id: "AO-116"
title: "Testing character reference images on Higgsfield's image models"
summary: "Three controlled tests of what a saved character reference brings into a picture besides the character, on GPT Image 2.6 and Nano Banana Pro, counted blind by an agent."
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
  takeaway: "With only one of two men given a reference, GPT Image 2.6 put his look on the other man 4 times out of 4. A reference for each fixed it 6 of 6."
  points:
    - "A reference made from a whole picture put its lighthouse far off on the right in 12 of 12 beach scenes. None: 5 of 12."
    - "In unrelated scenes that whole picture mostly stayed out. Its beach came back in 1 of 6."
    - "Nano Banana Pro kept both men right with only one reference, 2 times out of 2."
  image: "/media/previews/testing-character-reference-images-on-higgsfield-s-image-models.webp"
  alt: "A blond young man in a white robe with a lantern and a book walks beside a tall blond staff fighter in a dark sleeveless top and red sash, in grey ruins at dusk"
---

Higgsfield lets you save a character as an "Element", a reference picture you tag in a prompt with an @ name. During my [week of unlimited images](/ledger/what-a-week-of-unlimited-ai-images-on-higgsfield-really-allows/) I tested what an Element brings into a picture besides the character, and had a Claude agent count the results blind. **In my tests two characters in one picture each needed their own Element, and an Element made from a whole picture copied that picture's layout when the new scene was close to it.** With only one man referenced, both [GPT Image 2.6](/ledger/ten-ai-image-models-tested-on-the-same-26-prompts/) models gave his look to the other man in all 4 pictures. Ichigo's whole-picture Element put its lighthouse far off on the right in all 12 beach pictures, against a lighthouse anywhere in 5 of 12 with no Element.

- **One Element, two men: swapped 4 of 4 on GPT Image 2.6.** I wrote a new character in words beside [Yusef](/ledger/characters-in-inscryption/)'s Element. Both GPT Image 2.6 models put Yusef's face, robe and sword on the new man and handed Yusef's lantern to a bearded stranger. Nano Banana Pro kept Yusef right both times.
- **An Element each: right 6 of 6.** The same words plus a test Element for the new man. All three models kept the two apart.
- **A whole picture as the Element, in new scenes: its beach came back once in 6.** Ichigo's Element is a whole storybook picture with a boat, a snail and a lighthouse. In a market street, a garden swing and a bedroom, one market street came out with the beach at the end of it. With no reference, none did.
- **A whole picture as the Element, back on the beach: its lighthouse 12 of 12.** In storybook pages close to the source picture, the Element put a lighthouse far off on the right every time, where its source picture has one. With no Element 5 of 12 had one, anywhere in the frame.

## Two characters, one Element

The new character is a tall blond staff fighter I'm still designing. I described him in about 60 words and had him walk beside Yusef, who has an Element: a blond young man in a white robe with gold earrings, a sword, a book and a lantern. Two tries each on three models.

<ao-matrix cols="New man in words only|New man with his own Element" views="Try 1|Try 2" aspect="16/9">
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
<figcaption><b>The same words, with and without an Element for the new man</b><span class="ao-meta">Left: only Yusef has an Element. Right: both do. Switch tries with the buttons.</span></figcaption>
</ao-matrix>

**On both GPT Image 2.6 models the Element went to the wrong man every time.** The man carrying the staff, which is the new character's role, got Yusef's face, hair, earrings, white robe and sword. Yusef's role, the man with the lantern, went to a dark-haired bearded man who isn't in either reference. Going by who holds what, Yusef's look landed on the new man.

**Nano Banana Pro got it right with no help.** Yusef kept his look and his lantern in both tries. The new man came out blond and tall as written, in an outfit it made up.

**An Element for each man fixed it on all three models.** Each one came out as his reference, with his own prop, in all 6 pictures. One Nano Banana Pro try drew the fighter's top a lighter grey than his reference. This is one pair of look-alike blond men and one prompt, so it's what this test showed, not a rule I've proven for every pair.

## A whole picture as the Element

Ichigo's Element is a whole picture, not a character sheet. It's a picture from earlier in the week: Ichigo in a yellow rowboat on the sand, a big snail on the right and a lighthouse in the corner. To test the opposite case I also made an Element from a crop of just her, which still shows a strip of sea and some flowers behind her.

<ao-compare cols="2" aspect="16/10">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/reference.webp" alt="Ichigo, a pink-haired girl with red polka dots in her hair, sulking in a yellow rowboat on a beach, a big snail on the right and a lighthouse in the corner, in watercolor"><figcaption><b>The whole picture</b><span class="ao-meta">Her Element for the storybook</span></figcaption></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/crop-reference.webp" alt="A crop of just Ichigo, chin in hand, with flowers and a strip of sea behind her"><figcaption><b>The crop</b><span class="ao-meta">The test Element of just her</span></figcaption></figure>
</ao-compare>

### In new scenes

I wrote three scenes with no beach in them: a market street at noon, a garden swing at dusk and a bedroom on a rainy afternoon. Each ran with the whole picture as her Element, with the crop, and with no Element at all, once on each GPT Image 2.6 model.

<ao-matrix cols="Whole picture|Crop of her|No Element" views="Flare|Sunburst" aspect="16/9">
<div data-row="Market street">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-market-whole-ref-flare.webp" alt="Ichigo scowling with a bag of bread in a pastel market street, whole-picture Element, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-market-whole-ref-sunburst.webp" alt="Ichigo in a market street that ends at the sea, with sailboats, a lighthouse, a giant smiling snail and two crabs, whole-picture Element, Sunburst" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-market-crop-ref-flare.webp" alt="Ichigo in a market street with domed towers, crop Element, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-market-crop-ref-sunburst.webp" alt="Ichigo in a hill-town market street, crop Element, Sunburst" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-market-no-ref-flare.webp" alt="Ichigo in an old-town market street, no Element, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-market-no-ref-sunburst.webp" alt="Ichigo in a hill-town market street with a bell tower, no Element, Sunburst" loading="lazy"></figure>
</div>
<div data-row="Garden swing">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-swing-whole-ref-flare.webp" alt="Ichigo on a rope swing at sunset with water on the horizon, whole-picture Element, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-swing-whole-ref-sunburst.webp" alt="Ichigo on a garden swing at dusk by a birdbath, whole-picture Element, Sunburst" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-swing-crop-ref-flare.webp" alt="Ichigo on a garden swing at dusk with a birdhouse, crop Element, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-swing-crop-ref-sunburst.webp" alt="Ichigo on a porch swing at sunset with a bay behind her, crop Element, Sunburst" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-swing-no-ref-flare.webp" alt="Ichigo on a garden swing by a stone lantern and hydrangeas, no Element, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-swing-no-ref-sunburst.webp" alt="Ichigo on a garden swing at dusk above a valley, no Element, Sunburst" loading="lazy"></figure>
</div>
<div data-row="Bedroom">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-bedroom-whole-ref-flare.webp" alt="Ichigo glaring out of a rainy bedroom window, whole-picture Element, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-bedroom-whole-ref-sunburst.webp" alt="Ichigo in a rainy bedroom with a cat on the bed and three songbirds on the rug, whole-picture Element, Sunburst" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-bedroom-crop-ref-flare.webp" alt="Ichigo in a rainy bedroom, crop Element, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-bedroom-crop-ref-sunburst.webp" alt="Ichigo in a rainy bedroom with a framed landscape on the wall, crop Element, Sunburst" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-bedroom-no-ref-flare.webp" alt="Ichigo in a rainy bedroom with a dollhouse, no Element, Flare"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t01-bedroom-no-ref-sunburst.webp" alt="Ichigo in a rainy bedroom, no Element, Sunburst" loading="lazy"></figure>
</div>
<figcaption><b>Three new scenes, three ways</b><span class="ao-meta">Switch models with the buttons.</span></figcaption>
</ao-matrix>

**The whole picture mostly stayed out of new scenes.** One Sunburst market street came out with the whole beach at the end of it: the sea with sailboats, a lighthouse, a giant smiling snail and two crabs. One Flare garden swing had a sea or lake on the horizon. The other 4 showed no clear sign of it. One of those had pale washes behind the houses that the counter couldn't call either way.

**The crop and no Element did about as well.** One crop picture had a bay behind the swing. No picture without an Element showed the sea for sure. With 6 pictures a group, one picture is the whole difference, so I wouldn't read more into it than that.

**The things the prompts asked for came out every time.** Polka dots in her hair in all 18 and strawberries in her hair in none, which is how I asked for her.

### Back in the storybook

Earlier in the week I used the whole-picture Element for a 12-spread storybook of Ichigo on her beach, and a lighthouse nobody asked for kept showing up. To find out where it came from I ran 6 of those pages again with only the @ name changed: once with the crop Element and once with just the name Ichigo and no Element. The agent then counted all 36 pictures mixed together in one blind pack: the storybook's first try of each page plus the two new versions.

<ao-matrix cols="Whole picture|Crop of her|No Element" views="Flare|Sunburst" aspect="16/9">
<div data-row="Asleep at dawn">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p01-whole-ref-flare.webp" alt="Ichigo asleep in her yellow rowboat on the sand at dawn, whole-picture Element, Flare: a lighthouse far off on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p01-whole-ref-sunburst.webp" alt="Ichigo asleep in her yellow rowboat on the sand at dawn, whole-picture Element, Sunburst: a lighthouse far off on the right" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p01-crop-ref-flare.webp" alt="Ichigo asleep in her yellow rowboat on the sand at dawn, crop Element, Flare: no lighthouse"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p01-crop-ref-sunburst.webp" alt="Ichigo asleep in her yellow rowboat on the sand at dawn, crop Element, Sunburst: no lighthouse" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p01-no-ref-flare.webp" alt="Ichigo asleep in her yellow rowboat on the sand at dawn, no Element, Flare: no lighthouse"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p01-no-ref-sunburst.webp" alt="Ichigo asleep in her yellow rowboat on the sand at dawn, no Element, Sunburst: no lighthouse" loading="lazy"></figure>
</div>
<div data-row="Crabs bring presents">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p03-whole-ref-flare.webp" alt="Crabs carry shells and flowers up the sand to Ichigo's rowboat, whole-picture Element, Flare: a lighthouse far off on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p03-whole-ref-sunburst.webp" alt="Crabs carry shells and flowers up the sand to Ichigo's rowboat, whole-picture Element, Sunburst: a lighthouse far off on the right" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p03-crop-ref-flare.webp" alt="Crabs carry shells and flowers up the sand to Ichigo's rowboat, crop Element, Flare: no lighthouse"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p03-crop-ref-sunburst.webp" alt="Crabs carry shells and flowers up the sand to Ichigo's rowboat, crop Element, Sunburst: a lighthouse on the right" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p03-no-ref-flare.webp" alt="Crabs carry shells and flowers up the sand to Ichigo's rowboat, no Element, Flare: a lighthouse on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p03-no-ref-sunburst.webp" alt="Crabs carry shells and flowers up the sand to Ichigo's rowboat, no Element, Sunburst: no lighthouse" loading="lazy"></figure>
</div>
<div data-row="A rainbow">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p05-whole-ref-flare.webp" alt="Ichigo sits with her back to a rainbow over the sea, whole-picture Element, Flare: a lighthouse far off on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p05-whole-ref-sunburst.webp" alt="Ichigo sits with her back to a rainbow over the sea, whole-picture Element, Sunburst: a lighthouse far off on the right" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p05-crop-ref-flare.webp" alt="Ichigo sits with her back to a rainbow over the sea, crop Element, Flare: a lighthouse on the left"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p05-crop-ref-sunburst.webp" alt="Ichigo sits with her back to a rainbow over the sea, crop Element, Sunburst: a lighthouse on the left" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p05-no-ref-flare.webp" alt="Ichigo sits with her back to a rainbow over the sea, no Element, Flare: a lighthouse on the left"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p05-no-ref-sunburst.webp" alt="Ichigo sits with her back to a rainbow over the sea, no Element, Sunburst: no lighthouse" loading="lazy"></figure>
</div>
<div data-row="The snail far out at sea">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p09-whole-ref-flare.webp" alt="The snail splashes down far out at sea while Ichigo looks away, whole-picture Element, Flare: a lighthouse far off on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p09-whole-ref-sunburst.webp" alt="The snail splashes down far out at sea while Ichigo looks away, whole-picture Element, Sunburst: a lighthouse far off on the right" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p09-crop-ref-flare.webp" alt="The snail splashes down far out at sea while Ichigo looks away, crop Element, Flare: no lighthouse"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p09-crop-ref-sunburst.webp" alt="The snail splashes down far out at sea while Ichigo looks away, crop Element, Sunburst: a lighthouse far off in the centre" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p09-no-ref-flare.webp" alt="The snail splashes down far out at sea while Ichigo looks away, no Element, Flare: no lighthouse"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p09-no-ref-sunburst.webp" alt="The snail splashes down far out at sea while Ichigo looks away, no Element, Sunburst: a lighthouse far off in the centre" loading="lazy"></figure>
</div>
<div data-row="Sunset with the animals">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p11-whole-ref-flare.webp" alt="Animals crowd around Ichigo's rowboat at sunset, whole-picture Element, Flare: a lighthouse far off on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p11-whole-ref-sunburst.webp" alt="Animals crowd around Ichigo's rowboat at sunset, whole-picture Element, Sunburst: a lighthouse far off on the right" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p11-crop-ref-flare.webp" alt="Animals crowd around Ichigo's rowboat at sunset, crop Element, Flare: a lighthouse on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p11-crop-ref-sunburst.webp" alt="Animals crowd around Ichigo's rowboat at sunset, crop Element, Sunburst: a lighthouse on the left" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p11-no-ref-flare.webp" alt="Animals crowd around Ichigo's rowboat at sunset, no Element, Flare: a lighthouse on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p11-no-ref-sunburst.webp" alt="Animals crowd around Ichigo's rowboat at sunset, no Element, Sunburst: no lighthouse" loading="lazy"></figure>
</div>
<div data-row="Night">
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p12-whole-ref-flare.webp" alt="Ichigo asleep in her rowboat on the sand under the stars, whole-picture Element, Flare: a lighthouse far off on the right"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p12-whole-ref-sunburst.webp" alt="Ichigo asleep in her rowboat on the sand under the stars, whole-picture Element, Sunburst: a lighthouse far off on the right" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p12-crop-ref-flare.webp" alt="Ichigo asleep in her rowboat on the sand under the stars, crop Element, Flare: no lighthouse"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p12-crop-ref-sunburst.webp" alt="Ichigo asleep in her rowboat on the sand under the stars, crop Element, Sunburst: no lighthouse" loading="lazy"></figure>
<figure><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p12-no-ref-flare.webp" alt="Ichigo asleep in her rowboat on the sand under the stars, no Element, Flare: a lighthouse on the left"><img src="/media/testing-character-reference-images-on-higgsfield-s-image-models/t03-p12-no-ref-sunburst.webp" alt="Ichigo asleep in her rowboat on the sand under the stars, no Element, Sunburst: no lighthouse" loading="lazy"></figure>
</div>
<figcaption><b>Six storybook pages, three ways</b><span class="ao-meta">The left column is the storybook's own first try of each page. Switch models with the buttons.</span></figcaption>
</ao-matrix>

**The whole picture put its lighthouse in every picture.** All 12 had one, each far off on the right like the tower in its source picture. With no Element 5 of 12 had a lighthouse, only 2 of them clearly on the right. With the crop it was 6 of 12, again only 2 on the right. So a seaside storybook gets a lighthouse about half the time on its own, and the whole-picture Element made it every time, in one spot.

**The snail followed the picture too.** Every prompt asked for the snail but none said which side of the picture it goes on. It sat on the right, where it is in the source picture, in 12 of 12 with the whole picture, 10 of 12 with the crop and 6 of 12 with no Element.

<details><summary>How the pictures were counted</summary>

- **Blind.** The pictures were copied under neutral names (case-A01, case-B01 and so on) in a shuffled order, with the key that maps them back kept apart. The counting agent never saw the prompts or which group a picture was in.
- **At full size.** A Claude Opus 5.5 agent looked at every picture and cropped the corners and backgrounds at higher zoom before scoring. Anything it couldn't settle it marked unsure, and I report those as unsure.
- **Its questions.** For Ichigo: is there a boat, open water, a snail, a lighthouse, crabs or seabirds, and which third of the frame is she in. For the two men: each man's hair, beard, outfit and prop, and which of two unnamed reference pictures each one looks like.
- **Free.** Every picture was made on Higgsfield's unlimited week, with the plan's credits checked before and after.

</details>
