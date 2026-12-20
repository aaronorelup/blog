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
    - "One wobble from the end of a thunderclap became a kick drum. Four pieces of the crack became a handclap."
    - "You can hear the original sounds, the programmed instruments and the finished mix for each of the nine songs here."
  image: "/media/previews/gpt-6-3-astra-is-great-at-making-music.webp"
  loop: "/media/previews/gpt-6-3-astra-is-great-at-making-music.mp4"
  alt: "A singer in lightning-bolt earrings faces a long-beaked bird in a clerk’s cap as lightning jumps between the suitcases behind them."
---

I've never seen a model as good at making music as GPT-6.3 Astra. Some of the songs it made for [Night Shift](/labs/strange-signals/records/) are good enough to listen to on their own.

What impressed me most was how well it could mix in sounds and vocals from other places. For [Thunder, Returned](/labs/strange-signals/records/07/) I gave it about 15 seconds of a woman singing and five seconds of thunder. It wrote the music in code and turned the thunder into a kick drum and a handclap.

**[Play all nine songs on Night Shift](/labs/strange-signals/records/)**

Try **Thunder roll** first. Then play **Final mix**. At 1:05 the band drops out for the singer. When the beat comes back, listen for the low end of the thunder.

<ao-demo name="night-shift"><a href="/labs/strange-signals/records/07/">Hear Thunder, Returned</a></ao-demo>

## The kick drum and the handclap

This is the sentence I used in [the prompt for the music](/labs/strange-signals/play/#work/record-07).

> Pull the kick out of the ridiculous subsonic tail of the storm and turn small cracks into hands clapping.

Astra took one wobble from the end of the rumble, repeated it and dropped the pitch fast. That's the kick drum. It took four tiny pieces of the crack and played them a little out of step with each other. That's the sound of several people clapping together.

## The singer and the clerk

I used ElevenLabs Music v2 to generate the solo gospel vocal and ElevenLabs Sound Effects for the thunder. The singing and sound effects for the whole album took 3,796 ElevenLabs credits including the takes we threw out.

<details><summary>The exact directions I gave ElevenLabs</summary>

**Lyrics**

> [Verse]<br>
> Roll it back, roll it back.<br>
> The whole town jumped<br>
> when the ceiling cracked.<br>
> Give me my thunder back.

**Style**

`a cappella, solo woman singing in English, powerful mature gospel contralto, gravelly belt with raspy note attacks, blues inflections, rhythmically incisive call ending with a sustained vibrato, dry isolated lead vocal, 128 BPM, A minor`

**Avoid**

`instruments, background music, percussion, reverb, harmony, spoken word`

**Thunder**

`Field recording of a thunderclap. Low distant rolling rumble, a single enormous wide crack of thunder and a long natural decaying echo across an empty valley. No rain, music or voices.`

</details>

The singer has come to collect her thunder at the luggage counter. She kept the receipt. Play the **Coded PA clip** to hear the clerk call her number.

Astra made "nine, two, five" in code. A train of little pulses does the work of vocal cords. Changing which frequencies ring out turns the buzz into vowels. A little filtered noise gives the voice its breath. A short echo off the wall puts the clerk on a loudspeaker. By the end of the song he's singing harmony.

I first got attached to that voice in a game called [The Airborne Slipper Cup](/labs/strange-signals/slipper-cup). You can [take the gym away](/labs/strange-signals/voice/) and hear how much of the sound comes from the room.

## How I made the nine songs

One of [my earlier experiments](/ledger/the-vocabulary-i-use-to-direct-ai/) was [Draw by Ear](/labs/strange-signals/play/11/), a song that gives you drawing instructions. I selected GPT-6.3 Astra on Medium for three cloud sessions. Each session ran three composers, one per song, and a fourth agent checked the work.

I gave each song a sound you could expect to hear in the picture and asked Astra to turn it into an instrument. In [Ne quittez pas](/labs/strange-signals/records/06/) the phone rings and then it plays bass.

One thing I'd do every time is check the notes the singer actually sang. I asked ElevenLabs for [Fold the Sea](/labs/strange-signals/records/01/) in F sharp minor. The Japanese vocal came back much closer to E minor. Astra raised her voice a whole step and kept the timing of her breaths.

[All three prompts for each song are here.](/labs/strange-signals/play/#category/records) You can [download the MP3s](/labs/strange-signals/records/) if you just want the music.
