---
id: "AO-119"
title: "How a dental drill got into my AI dance album"
summary: "I wanted a singer you could dance to and a dental assistant begging you to hold still. Where do you get those two voices?"
date: 2026-12-19
topic: "learning"
draft: false
credits:
  owner: "Aaron"
  worker: "GPT-6 fleet"
  orchestrator: "GPT-6"
preview:
  verdict: "The assistant is code"
  takeaway: "ElevenLabs generated the singing and sound effects. Nine AI agents each programmed a band and turned a noise from work into an instrument."
  points:
    - "The whine plays four notes at once. I also got a kick drum out of thunder and a bass line out of a telephone bell."
    - "I asked for F sharp minor on the first song. The agent had to move the vocal up a whole step to get it there."
  image: "/media/previews/how-a-dental-drill-got-into-my-ai-dance-album.webp"
  loop: "/media/previews/how-a-dental-drill-got-into-my-ai-dance-album.mp4"
  alt: "A cross section of a tooth opens up to show a dentist playing records in a nightclub called Club Pulp."
---

About a second into [Bite Down, Darling](/labs/strange-signals/records/02/) you hear a dentist's drill. A second later the whine starts turning into a chord. I gave nine AI agents the same assignment for [Night Shift](/labs/strange-signals/records/). Take a noise somebody hears at work and make me want to hear it again.

ElevenLabs generated the drill and the singing. The agent on this song wrote code to play the instruments and to make the little voice that says "Open wide."

**[Play all nine songs](/labs/strange-signals/records/)**

<ao-demo name="night-shift"><a href="/labs/strange-signals/records/02/">Hear Bite Down, Darling</a></ao-demo>

## Who said "Open wide"?

Try saying "open" slowly. Your lips close for the P. In the code that's 50 milliseconds of silence followed by a 21-millisecond puff of noise.

For "wide" the agent starts with a buzz and changes which parts of it ring out as the mouth goes from W to "ah" to "ee."

To get the sound of a public address speaker the agent turned up the middle frequencies from about 1,000 to 3,200 hertz. It added a faint echo on the left 65 milliseconds later and another on the right after 115. Play the **Coded PA clip** again. I keep listening for the P.

I got attached to that sound in [The Airborne Slipper Cup](/labs/strange-signals/slipper-cup), a game about catching a flying slipper with your foot. I wanted to know how the announcer sounded so much like a guy at the far end of a gym. You can [take the gym away](/labs/strange-signals/voice/) and hear what's left.

In [another round of experiments](/ledger/the-vocabulary-i-use-to-direct-ai/) the agents made [Draw by Ear](/labs/strange-signals/play/11/), a song that gives you drawing instructions. I asked for nine more songs with their own illustrated pages. This time I wanted singing and a sound from each place in the pictures.

## What I gave each agent

**One short vocal.** I used ElevenLabs Music v2. For the dentist's office I gave it four lines about the dance floor in your jaw and asked for a high tenor singing alone. That got me about 14 seconds of singing to work with.

**One sound effect.** I asked ElevenLabs Sound Effects for three quick bursts of a drill. It gave me one five-second spin. We cut it into three. The singing and effects for the whole album took 3,796 ElevenLabs credits including the takes we threw out.

<details><summary>The exact directions for the singer and drill</summary>

**Lyrics**

> Bite down, hold still, darling.<br>
> There’s a dance floor in your jaw.<br>
> One more turn, one more turn,<br>
> and I can hear it all.

**Style**

> a cappella, solo man singing in English, agile high tenor, clear falsetto flips, playful soulful syncopation, driving disco phrasing, dry isolated lead vocal, 132 BPM, C minor

**Avoid**

> instruments, background music, percussion, reverb, harmony, spoken word

**Drill**

> Three very short high-pitched bursts from an electric dental drill with a clear pause between bursts. Each sounds like a tiny motor revving up and stopping. Bzzzt. Silence. Bzzzt. Silence. Bzzzt. Clean recording with no other sounds, no screams, no speech.

</details>

**A job for the noise.** This is the part of [the prompt](/labs/strange-signals/play/#work/record-02) I'd keep.

> Let the drill spin up in the world, clearly audible and mercifully brief. Pitch its slowdown into a beautiful chord.

The agent played the whine at four different speeds to get C, E flat, G and D. It also cut out 85 milliseconds of the drill to play little plucked notes. **Final mix** takes you to 1:04 where you can hear the drill wind down and the singer come back in.

## What came back

I used three cloud computers. Each ran three agents composing independently and a fourth producing and checking their work. They programmed the band right down to [the sound of a hand stopping a guitar string](/labs/strange-signals/records/03/).

Before you write the music, check what notes the singer actually sang. I asked for [Fold the Sea](/labs/strange-signals/records/01/) in F sharp minor. The Japanese vocal came back much closer to E minor. The agent raised her voice a whole step and kept the timing of her breaths.

On [Thunder, Returned](/labs/strange-signals/records/07/) one wobble at the end of the thunder became the kick drum. Four little pieces of the crack became a handclap. On [Ne quittez pas](/labs/strange-signals/records/06/) the phone rings and then it plays bass.

"All of them???" was my reaction. Apparently I asked for nine songs without expecting to like nine songs.

[Each song has its own page and all three prompts.](/labs/strange-signals/play/#category/records) The [album player](/labs/strange-signals/records/) lets you hear the original sounds by themselves.

Back at the dentist I gave the tenor the line "and I can hear it all." It sounds like he sang "and I can't hear it all." We went with what we heard for the lyrics on the page.

He does have a drill going right next to his head.
