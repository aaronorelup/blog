---
id: "AO-123"
title: "How AI made a 20-minute record out of code"
summary: "Keep Warm is ten songs set in a kitchen at 2am. This is every step of how it was made, with parts you can mute, bend and rewrite."
date: 2026-12-24
topic: "learning"
draft: false
credits:
  owner: "Aaron"
  worker: "Opus 5.6"
preview:
  verdict: "It never heard a note"
  takeaway: "Claude typed every note as code, had recorded instruments play them, and mixed the whole thing by measuring."
  points:
    - "No singing model was used. ElevenLabs said the words and code moved each syllable onto a note."
    - "The code is 1.5 MB. The other 6.5 GB is recordings, voices and old versions."
    - "The post ends with a prompt anyone can copy to make their own song this way."
  image: "/media/previews/how-ai-made-a-20-minute-record-out-of-code.webp"
  alt: "Twelve colored waveforms stacked like a small music studio, one for each instrument"
---

I asked Claude for a 20-minute record and it wrote one the way you'd write a program. Every note, drum hit and effect is typed out. Recorded instruments play the notes, ElevenLabs did the voices, and code turned the talking into singing. Claude can't hear, so it mixed the record by measuring it.

I love this record. You can play it here or [open the kitchen](/labs/keep-warm/) for the version with the lyrics.

<figure><audio src="/media/music/keep-warm.mp3" controls preload="none"></audio><figcaption><b>Keep Warm</b> Ten songs, 20 minutes 33 seconds</figcaption></figure>

If you'd rather make your own, [the prompt is at the bottom](#the-prompt).

## Take the band apart

This is eight bars of the second song, Toast. Every part is on its own track, so you can hear what each one is doing. The Player is one of the two people in the record, and he explains each step if you ask.

<ao-demo name="keep-warm" part="tracks">The mixer needs JavaScript.</ao-demo>

## Change the tune while it plays

A melody is a list. It says which note, when, and for how long. These are the real notes from Toast. Drag one up, down or sideways, pull its right edge to make it longer, or tap an empty spot to add one.

<ao-demo name="keep-warm" part="tune">The melody editor needs JavaScript.</ao-demo>

No tool suggested notes. Several copies of Claude each wrote a tune, and the winner was picked without knowing who wrote it.

## Most of the instruments are real

I thought Claude had built all the instruments. It built the synths and some of the basses. The pianos, guitars, horns, strings and most of the drums start as recordings of real ones, 8,334 of them, mostly one note each. Claude wrote the code that picks a recording, bends it and joins it to the next one.

<ao-demo name="keep-warm" part="players">The instruments need JavaScript.</ao-demo>

## ElevenLabs talked and code made it sing

I also thought ElevenLabs sang it. It never saw a melody. It got the words and one direction, which was to sing slowly with every syllable separate. Claude threw away whatever tune came back, cut the recording into syllables and put each one on a note it had written.

<ao-demo name="keep-warm" part="singing">The singing demo needs JavaScript.</ao-demo>

It sounds like a robot on its own. The record hides that with doubles, effects and the band.

## The voices got directions like actors

Each spoken line went out with a direction in brackets. Most got two tries and some got six. Code kept the try with the right words and the most energy, then put the voice in a room.

<ao-demo name="keep-warm" part="voices">The voices need JavaScript.</ao-demo>

## Effects are small bits of code

Play the music and pull the speed down. The pitch falls with it because it's the same recording moving slower. That's how the record does its tape stops and the washing machine that speeds up.

<ao-demo name="keep-warm" part="effects">The effects need JavaScript.</ao-demo>

## Mixed without hearing it

Claude used numbers, speech recognition and AI models that can describe audio. Speech recognition caught 174 of the 186 lines in the finished record. The polish at the end is a small change. Most of the quality was already in the parts.

<ao-demo name="keep-warm" part="mixing">The mixing demo needs JavaScript.</ao-demo>

## The code is the small part

The whole project was about 6.5 GB. The code is 13,454 lines and it's smaller than a photo from your phone.

<ao-bars unit="MB">
<table><thead><tr><th>What</th><th>Size</th></tr></thead>
<tbody><tr><td>Old versions and test renders</td><td>4104</td></tr><tr><td>Recorded instruments</td><td>1249</td></tr><tr><td>Downloaded tools</td><td>656</td></tr><tr><td>Separate tracks of the final songs</td><td>463</td></tr><tr><td>Every try of every line</td><td>69</td></tr><tr><td>Code</td><td>1.5</td></tr></tbody></table>
<figcaption><b>Where 6.5 GB went</b></figcaption>
</ao-bars>

Since it's all code, changing a chord or a drum hit means changing a few characters and rendering the song again. A new voice for a character is more work, because every one of their lines has to be recorded again.

## The prompt

Fill in the brackets and paste it into Claude Code, Codex or any agent that can run code on your computer. This is a general version of how Keep Warm was made. I haven't run this exact one yet. Start with a short song.

<div class="kw-prompt">

```text
Make me a song in code. You write every note. No AI song generator.

FILL THIS IN (or write "surprise me")
Length: [3 MINUTES IS A GOOD FIRST TRY. MINE WAS 20]
The feeling it should leave: [TRY TWO THAT FIGHT, LIKE "COZY AND A LITTLE SAD"]
Who is in it and where they are: [PEOPLE, A PLACE, A TIME OF DAY]
It must have: [STYLES, INSTRUMENTS, LANGUAGES, JOKES]
It must not have: [ANYTHING YOU HATE]

SET UP
- Work in a new folder. Use Python with numpy, scipy, soundfile, pedalboard and praat-parselmouth, plus ffmpeg. If something is missing, install it or find a free replacement.
- Get recorded instruments that are free to use, like VSCO 2 Community Edition or the Versilian Community Sample Library. Check the licence of everything you download. Use synths for sounds that shouldn't exist.
- For voices, use ElevenLabs if I give you a key. Otherwise use a free speech model that runs on this computer. Read the key from an environment variable and never write it into a file. If neither works, make it an instrumental and tell me.
- Write a small player: notes go in as pitch, start, length and strength, and audio comes out. Keep each instrument on its own track. Test it on eight bars before you write a whole song.

PLAN BEFORE YOU MAKE A SOUND
1. Find one idea that only works as music. Say it in two sentences. If it works just as well as a short story, find another.
2. Write down who is in it, what each one wants, what changes, what gets set up early and pays off late, and the last ten seconds.
3. Map every section: key, speed, style, chords, what is new and what goes quiet. Let it breathe. A good melody gets room to linger, and there are places where almost nothing happens.
4. The tune is usually the weakest part of AI music, so spend the most time here. Write three different main tunes, from separate agents if you can. Compare them as bare notes without knowing which is which. Keep the one that is easiest to remember. When it comes back later, change it.

MAKE IT SOUND PLAYED
- Lead lines slide into notes, fall off the ends, get louder and softer, and stop to breathe. Vibrato arrives late.
- The bass is a lead instrument. Give it riffs with holes in them.
- Drums sit slightly off the grid on purpose, with quiet hits between the loud ones and more than one groove.
- Glitches and effects are played like instruments. Each has a reason in the story and lands back on the beat.
- Never copy and paste bars to fill time.
- Someone who misses the story should still love it as music.

VOICES
- Speaking: give each line an acting direction, record two to six tries, and keep the one with the right words and the best energy. Put the voice in a real place, like across a room or on a phone. Rewrite any line a person would never say.
- Singing: have the voice say the line slowly with every syllable separate. Throw away its tune. Cut the recording into syllables, then stretch and tune each one onto the note you wrote. Doubles, effects and the band hide the robot in it.

CHECK IT
- You can't hear this, so measure it, and never tell me you listened. From the full mix, check that speech recognition gets every word, the kick and the bass don't cover each other, nothing clicks or distorts, there are no accidental gaps, and every moment you planned is really in the audio.
- When you compare two versions, set them to the same loudness first. Louder always seems better.
- If you can reach a model that accepts audio, ask it what happens and where it got bored. Treat it as one opinion.
- Make a rough version of the whole song early. Then keep fixing the weakest part. Stop when two rounds in a row find nothing real. Keep every version, because I might like an earlier one more.

GIVE ME
The song as WAV and MP3, and one web page that opens on my computer where I can play it, jump to any section and turn each instrument on and off. Then tell me in plain words what it's about, what is still weak and what it cost. Keep the notes, lines and settings as code so I can ask for changes.

Make the choices yourself and keep going. Only stop to ask me before you spend money or do something that can't be undone.
```

</div>

*Written by Claude in my voice. Some of the keys, strings and horns were built from recordings by MTG, Mattias Westlund (Sonatina Symphonic Orchestra) and Greg Sullivan.*
