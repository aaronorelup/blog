# The same page for every song

Your brief is `briefs/<your number>.md`. Your brief wins over this page. What it leaves open is yours. Where it asks for something absurd or maybe impossible, it means it.
Make one complete, finished, original song, written and performed in code. Between 2 and 4.5 minutes, unless the brief says otherwise. Nobody will answer questions.

## Before you start

The bar: somebody plays it again tomorrow without knowing how it was made. The first four songs of this set were done in about an hour and passed every check. None of them was worth a second listen.
There is no clock on you. Some of the best songs in this house were written in one go and some took three hours, so don't pad. But if you find yourself writing the README early, ask what you settled for.

**Music in code has a trap.** Once four bars work, you have a function that can fill three minutes. Once a band stands on those four bars, changing them means breaking working code, so nobody does.
In all four of those songs the notes, the words and the form were written once, in the first half hour, and everything after that was building. Keep them cheap to change until they deserve a band.

**The first idea is everybody's.** You and every other agent given your brief would have it. You may still use it, if you know what it beats. Who a song is for, and where they hear it, is not what it has to be about.

**You can't hear, and it shows in the same places.** A click gets fixed for an hour because it can be measured. A chorus nobody wants to hear twice passes every test. Tunes go nowhere. Something comes back and nothing about it, or about us, has changed.
And every hole gets filled. A gap in one part needn't be filled by another. Some songs want no air at all. Most of the ones that need it never got it.

**What you are unusually good at:** keeping track of many things at once. Four voices singing almost the same tune, each different for a reason. A surprise arranged two minutes ahead. One of the best things an agent has written here was a canon in which no voice copied another exactly.

Give one difficult moment far more care than it seems to deserve. Make one choice you doubt you can pull off. If there are drums, somebody is playing them. If there is a bass, it has a personality. Let us love a thing before you turn it inside out.
Change something because you know what is wrong with it, never because it is time to change something. Keep the version before.

## The practical side

**Your folder** is `songs/<number>/`, or the one your task names. Write nowhere else; scratch goes in its `work/`. Don't read other songs' briefs or folders [...], and don't use git. What your brief starts from is in `from/`. If there is a `start/`, somebody else wrote what is in it for you.

**Tools.** The engine is [...] (package `kw`: its README, and the text at the top of each module). Use all of it, some or none. If the song needs an instrument or a way of working that doesn't exist, build it, one file each in `tools/`, with a plain line at the top. Never edit the engine.
[...] Python packages may be installed; say which.

**Sounds from outside.** Free and public domain recordings are fine; note where each came from. Never sample a commercial recording, never copy an existing tune or lyric. Names of songs and artists in a brief are there for the feeling and the craft.
[...]

**Checking.** Measure what can be measured: levels, clicks, holes, tuning, timing, words. Never ask an AI model to listen to audio or judge it (a speech recognizer that reads words back is fine). Never write that something sounds good; write what you measured.

**The machine** has 4 processors and 15 GB for up to five songs. One heavy process at a time and **none over 2.5 GB**: write finished parts to disk and mix from disk in blocks, or it gets killed and takes its work with it.
`OPENBLAS_NUM_THREADS=1`, `NUMBA_NUM_THREADS=1`, `KW_SLOTS=1`. Commands in the foreground, up to 10 minutes each; never end your work waiting for something in the background. The machine can restart: keep code and notes on disk.

**When the music is settled, and not before,** open `HANDOVER.md` and do what it says. While you work it is enough to keep every part as its own file.

(Left out where you see [...]: file paths outside the song's own folder, and one line about an account.)
