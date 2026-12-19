---
id: "AO-117"
title: "What I ask AI to teach me before I vibe code"
summary: "I wanted a game to feel like a Japanese music video. I asked Codex to build me a half-hour lesson I could play in my browser."
date: 2026-12-19
topic: "learning"
draft: false
credits:
  owner: "Aaron"
  worker: "GPT-6 fleet"
  orchestrator: "GPT-6"
preview:
  verdict: "Keep the bad run"
  takeaway: "In Jai Ball the contrast between a stiff run and a great dance is part of the joke. I want to spend the animation time on the dance."
  points:
    - "An explorable explanation lets me change one thing and see if I actually understand the term for it."
    - "I can save the choices I like and hand the next AI a much more specific job."
  image: "/media/previews/i-asked-for-a-lesson-before-i-asked-for-a-game-v5.webp"
  alt: "A man in a suit balances on one leg in front of a green curtain at a bookkeeping awards ceremony."
---

Some of the running in [Jai Ball](https://www.youtube.com/watch?v=m8ErgDgVpZw&t=184s) is terrible. I love it. Thirty seconds into that same video there's [footwork](https://www.youtube.com/watch?v=m8ErgDgVpZw&t=27s) I'd be thrilled to have in a game. If I'd asked AI to improve the animation across the board, I'd have asked it to fix part of the joke.

I wanted to use some of what I love about [Barbapapa's channel](https://www.youtube.com/@ajotto) in a game I'm working on. So I had Codex build [an interactive English guide to Barbapapa](/labs/strange-signals/). You can [compare the run and the dance](/labs/strange-signals/#art) side by side.

## I needed a word for the thing I wanted back

I started out asking for a report. Halfway through writing the prompt I realized I was about to get another Markdown file.

The words I ended up using were "explorable explanation." For me that means I get to change something in the explanation and find out if I understood it.

Here's one of the experiments. A farm union treasurer is getting an award for bookkeeping. He's supposed to jog over to the mark on the floor and bow. There are three takes of the same thirteen seconds.

<ao-game src="/labs/strange-signals/plaza.html#compare" poster="/media/previews/i-asked-for-a-lesson-before-i-asked-for-a-game-v5.webp" label="The bookkeeping award" aspect="5/4" note="Pause at 6.2 seconds and switch between the two takes that start stiffly."><a href="/labs/strange-signals/#gesture">Compare the treasurer's three takes</a></ao-game>

I like the one where he jogs in like a piece of furniture and then dances like he owns the hall. Watch his hands. His hips start the turn, his shoulders catch up and his wrists get there last. The term I needed was overlapping action.

That's a pretty useful thing to be able to tell an animator. I can even say when I want the change to happen. Save the overlapping action until his shoe hits the mark.

## Picking the reference is still my job

I watched the page come together and realized there was another video I had to put in it. [An older guy sings on a TV show](/labs/strange-signals/#watch/shrimp). He's got a fried shrimp on his head and he's way too wiggly. The way he moves is the whole reason I'm watching. A lot of the background is colored triangles. They change constantly and they do their job just fine.

Those two videos give me different instructions. In one I want to spend my time on a few seconds of the animation. In the other I want to spend it on one part of the picture for the entire song.

I think a lot of my job as a vibe coder is going to be knowing enough to ask for a thing like this in the first place. AI can help me learn the vocabulary to direct AI. I still have to notice which part I'd be upset to see it improve.

## The prompt I'd reuse

> Build a 30-minute explorable explanation of these references for someone making a game. Put the clip next to the claim. Give me the terms a working animator would use. Show me an example and something I might confuse it with. Let me change one thing at a time. Give me a way to save my choices as directions for the next prototype.

The [prompt builder](/labs/strange-signals/#prompts) lets me choose which parts of a reference to keep or leave out. I gave three teams of AI agents different amounts of direction and kept the artist's name and videos out of all three prompts. You can [play the three games](/labs/strange-signals/#experiments) and see what the words got me.

I asked for "a stiff mask face" and got an actual mask in the first game, which is why I like the third prompt's details about the hairline, the heavy cheeks and how still the eyes should be.

The guy on the gym PA in Game B says "We open at nine" and "Slippers are to be put on in midair" in exactly the same tone. JavaScript makes his Japanese vowels by sending a buzz through filters that do the job of his mouth. It builds the music note by note at 128 beats a minute, giving you one chance to kick every eight beats.

<ao-game id="slipper-cup" src="/labs/strange-signals/slipper-cup.html" poster="/labs/strange-signals/stills/slipper-cup-50e4038895f7.webp" label="The Airborne Slipper Cup" note="Miss the first one on purpose. Tap or press Space when the next ring turns gold. Listen for the uneven thuds to turn into a steady bounce."><a href="/labs/strange-signals/slipper-cup.html">Play The Airborne Slipper Cup</a></ao-game>
