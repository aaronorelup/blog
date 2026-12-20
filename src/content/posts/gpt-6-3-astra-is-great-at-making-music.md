---
id: "AO-119"
title: "GPT-6.3 Astra is great at making music"
summary: "I asked for nine songs for nine illustrated pages. Each had to use a vocal and a sound effect from ElevenLabs."
date: 2026-12-19
topic: "learning"
draft: false
credits:
  owner: "Aaron"
  worker: "GPT-6.3 Astra Medium"
  orchestrator: "GPT-6"
preview:
  verdict: "I'd listen to these"
  takeaway: "Astra wrote the music in code, mixed in the vocals and turned everyday sounds into instruments."
  points:
    - "On A Bainha do Dia, a sewing machine sets the tempo for eight bars. Listen to the piano try to keep up."
    - "You can hear the original sounds, the programmed instruments and the finished mix for each of the nine songs here."
  image: "/media/previews/gpt-6-3-astra-is-great-at-making-music-v2.webp"
  loop: "/media/previews/gpt-6-3-astra-is-great-at-making-music-v2.mp4"
  alt: "A seamstress at a treadle sewing machine stitches a city of lights into the hem of the night sky."
---

I've never seen a model as good at making music as GPT-6.3 Astra. Some of the songs it made for [Night Shift](/labs/strange-signals/records/) are good enough to listen to on their own.

What impressed me most was how well it could mix in sounds and vocals from other places. For [A Bainha do Dia](/labs/strange-signals/records/03/) I gave it two clips. One was a woman singing in Brazilian Portuguese. The other was five seconds of a sewing machine. Astra wrote a samba around the rhythm of the needle.

**[Play all nine songs on Night Shift](/labs/strange-signals/records/)**

Play **Sewing machine** first. Listen to how it speeds up. Then try **Final mix**. It starts at 1:06, just before the piano has to follow the needle.

<ao-demo name="night-shift"><a href="/labs/strange-signals/records/03/">Hear A Bainha do Dia</a></ao-demo>

## The sewing machine sets the tempo

I put this line in [the prompt for the music](/labs/strange-signals/play/#work/record-03).

> Make the needle become the conductor for eight bars.

Astra measured the time between the taps of the needle and used those gaps to tell the band when to play. It even programmed the sound of a hand coming down on the nylon strings to stop a guitar chord.

The seamstress is sewing a name into the hem of the day. If you [open the song](/labs/strange-signals/records/03/) and tap a spool, the thread changes color. Rewind and you'll see exactly where you changed it.

## The singer and the foreman

I used ElevenLabs Music v2 to generate the solo vocal and ElevenLabs Sound Effects for the sewing machine. The singing and sound effects for the whole album took 3,796 ElevenLabs credits including the takes we threw out.

<details><summary>The exact directions I gave ElevenLabs</summary>

**Lyrics**

> [Verse]<br>
> Costura meu nome<br>
> na barra do dia,<br>
> se a noite rasgar,<br>
> eu volto amanhã.

**Style**

`a cappella, solo woman singing in Brazilian Portuguese, warm rounded mezzo with a smile in her voice, lilting Brazilian samba phrasing, gently syncopated melody, dry isolated lead vocal, 104 BPM, G major`

**Avoid**

`instruments, background music, percussion, reverb, harmony, spoken word`

**Sewing machine**

`Close sound of an antique treadle sewing machine hemming thick cotton. A few crisp needle taps, two short accelerating runs with low wooden treadle and bobbin clicks, a firm mechanical stop. No music or voices.`

</details>

Play **Mezzo alone** to hear the singer. Her first two lines mean "Stitch my name into the hem of the day." The little voice counting stitches in Portuguese comes from somewhere else. You can hear it in the **Coded PA clip**.

Astra made "um, dois, três, quatro" in code. A train of little pulses does the work of vocal cords. Changing which frequencies ring out turns the buzz into vowels. A short echo off the wall puts the foreman on a loudspeaker.

I first got attached to that voice in a game called [The Airborne Slipper Cup](/labs/strange-signals/slipper-cup). You can [take the gym away](/labs/strange-signals/voice/) and hear how much of the sound comes from the room.

## How I made the nine songs

One of [my earlier experiments](/ledger/the-vocabulary-i-use-to-direct-ai/) was [Draw by Ear](/labs/strange-signals/play/11/), a song that gives you drawing instructions. I selected GPT-6.3 Astra on Medium for three cloud sessions. Each session ran three composers, one per song, and a fourth agent checked the work.

I gave each song a sound you could expect to hear in the picture and asked Astra to turn it into an instrument. In [Ne quittez pas](/labs/strange-signals/records/06/) the phone rings and then it plays bass.

One thing I'd do every time is check the notes the singer actually sang. I asked ElevenLabs for [Fold the Sea](/labs/strange-signals/records/01/) in F sharp minor. The Japanese vocal came back much closer to E minor. Astra raised her voice a whole step and kept the timing of her breaths.

[All three prompts for each song are here.](/labs/strange-signals/play/#category/records) You can [download the MP3s](/labs/strange-signals/records/) if you just want the music.
