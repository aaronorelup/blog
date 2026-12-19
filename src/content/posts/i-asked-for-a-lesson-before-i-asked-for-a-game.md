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
  image: "/media/previews/i-asked-for-a-lesson-before-i-asked-for-a-game.webp"
  alt: "A red ticket machine and a row of smaller machines face the camera in a Japanese plaza."
---

Some of the running in [Jai Ball](https://www.youtube.com/watch?v=m8ErgDgVpZw&t=184s) is terrible. I love it. Thirty seconds into that same video there's [footwork](https://www.youtube.com/watch?v=m8ErgDgVpZw&t=27s) I'd be thrilled to have in a game. If I'd asked AI to improve the animation across the board, I'd have asked it to fix part of the joke.

I wanted to use some of what I love about [Barbapapa's channel](https://www.youtube.com/@ajotto) in a game I'm working on. So I had Codex build [Strange Signals](/labs/strange-signals/), an interactive guide to the channel. You can [try all three versions of the run and dance](/labs/strange-signals/#motionwrap) on an original character.

## I needed a word for the thing I wanted back

I started out asking for a report. Halfway through writing the prompt I realized I was about to get another Markdown file.

The words I ended up using were "explorable explanation." For me that means I get to change something in the explanation and find out if I understood it.

Here's one of the experiments. It's a row of ticket machines that bow. There's a control called phase offset. It changes how far into the same bow each machine is when the one next to it starts.

<ao-game src="/labs/strange-signals/plaza.html" poster="/media/previews/i-asked-for-a-lesson-before-i-asked-for-a-game.webp" label="The Courtesy Bureau" aspect="4/3" note="Try Phase offset at both ends. The machines keep the same dance."><a href="/labs/strange-signals/#lab">Play with the ticket machines</a></ao-game>

With some space between the bows, I see a bunch of little guys greeting me. At zero they look like they all work for somebody I'm about to meet.

That's a pretty useful thing to be able to tell an animator. I can even say when I want the change to happen. Let them wave whenever they feel like it until I walk through the wrong door.

## Picking the reference is still my job

I watched the page come together and realized there was another video I had to put in it. [An older guy sings on a TV show](/labs/strange-signals/#don). He's got a fried shrimp on his head and he's way too wiggly. The way he moves is the whole reason I'm watching. A lot of the background is colored triangles. They change constantly and they do their job just fine.

Those two videos give me different instructions. In one I want to spend my time on a few seconds of the animation. In the other I want to spend it on one part of the picture for the entire song.

I think a lot of my job as a vibe coder is going to be knowing enough to ask for a thing like this in the first place. AI can help me learn the vocabulary to direct AI. I still have to notice which part I'd be upset to see it improve.

## The prompt I'd reuse

> Build a 30-minute explorable explanation of these references for someone making a game. Put the clip next to the claim. Give me the terms a working animator would use. Show me an example and something I might confuse it with. Let me change one thing at a time. Give me a way to save my choices as directions for the next prototype.

The [style builder](/labs/strange-signals/#kit) lets me choose which parts of a reference to keep or leave out. I also tried [four versions of one tiny umbrella game](/labs/strange-signals/#checks) to see what those words actually get me.
