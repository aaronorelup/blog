# Tabs from a silent video: narration script

Narrator: ElevenLabs "Mike - Deliberate, Thoughtful, Professional", the voice of the series (AO-110, AO-111, AO-112).
One line = one take = one caption cue. Numbers are spelled the way they should be spoken.
Every number comes from docs/guitar-tab-research/video-only/RESULTS.md on branch research/video-only, or from the
score files beside it. Revised after two independent fact-checks (film/checks/).

String-choice shares are note-weighted (share of notes on the right string): development 80 / 88 / 98, new songs
90 / 93 / 99. RESULTS.md's window means are 82 / 89 / 98 and 91 / 94 / 99.

## ch01 The question

L01: Aaron is building an app that turns a video of someone playing fingerstyle guitar into tabs, guitar music written as fret numbers.
L02: The audio can tell you most of the notes that were played. But the same note can often be played in two, three or four places on the neck, so something still has to choose the string and the fret.
L03: So Aaron asked a simple question. How much of the tab can an AI read from the video alone, with no sound at all?
L04: And as it gets more help, one piece at a time, first about the guitar and then from the audio, how much does the video still add?

## ch02 A ladder of seven rungs

L05: The agents built a ladder. Rung zero is the silent video, and nothing else.
L06: Rung one adds the tuning and the capo. Rung two, a map of the frets.
L07: Rung three, the moments notes start, taken from the audio. Rung four, how many notes start at each moment.
L08: Rung five, the pitch of every note, as the audio heard it. And rung six, everything the audio tools can say.
L09: One Claude Opus five point five agent per song went up the ladder, on twenty seconds of each of six songs.
L10: Each answer was sealed before the next rung arrived. No agent being tested ever saw an answer key, the real tab timed to the recording. Only the scoring code read them.

## ch03 The silent video

L11: With no sound at all, the agents caught about four notes in ten at the right moment. And about half of what they marked wasn't a real note.
L12: On the notes they timed right, they named the right string seventy times in a hundred, and the right fret fifty-four. Eighty-two frets in a hundred were within two of the right one.
L13: Their best trick was their own idea. Hold the neck still in the picture, and watch each string blur when it's plucked.
L14: The tab score counts time, string and fret all at once, and takes off for missed and made-up notes. From silent video it was twenty-one out of a hundred. Only about one real note in six came out fully right.
L15: One song scored zero, because every note came twelve hundredths of a second early. Shift the whole answer by that much, and it scores thirty-six.
L16: Fingers move before the string sounds, so on six of the nine songs, the notes read from the video came a little early. And a finger resting on a string looks a lot like a finger pressing it.

## ch04 Adding the audio

L17: The tuning and the capo helped a little. On these six songs, the fret map added almost nothing. Every agent had already drawn its own, from the frets and the dots on the neck.
L18: The first big step was rung three. With the audio's note starts, timing went from forty-four to ninety-two, and the tab score doubled, to fifty-two.
L19: Knowing how many notes start at each moment added nothing.
L20: Then rung five. With the audio's pitch for every note, the only job left for the video is choosing the string and fret. The tab score jumped to eighty-eight.

## ch05 Choosing the string

L21: That choice is the real question for the app. So it was tested on twenty-three windows of twenty seconds, against two cheaper ways. Only notes whose pitch the audio got right count here, so the audio's own mistakes are left out.
L22: The first uses the notes alone, and places them so the hand moves as little as possible. It put eighty notes in a hundred on the right string.
L23: The second adds where the fretting hand is, found by a hand tracker on a map of the frets. An agent draws the map once per song. After that it uses no tokens. Eighty-eight.
L24: A vision agent watching the video got ninety-eight.
L25: Out of about fifteen hundred notes, the notes-only layout put three hundred on the wrong string. The vision agent, thirty-six.
L26: It won seventeen windows, tied five, and lost one by a hair. The ties are passages near the nut, the end of the neck by the tuning pegs, where every note has one sensible place.
L27: The biggest wins are where the player moves up the neck. On Closer, the layout got a third to two thirds of the strings right. The agent got eighty-eight to ninety-nine.

## ch06 Doubtful notes

L28: On rung six the agents could also flag notes that looked wrong. About one note in eight in the audio's list was wrong.
L29: When they flagged a note, they were right twenty-five times out of thirty. But they caught fewer than half of the wrong notes. Many wrong notes are slaps and thumps the audio hears as pitches, and the video sees the hand hit the guitar.
L30: On one song they found all thirteen string slaps. On the others, only four of sixteen. They never flagged a thump on the body of the guitar, and found only seven of eighteen hammer-ons and pull-offs.

## ch07 Three new songs

L31: Then every method was frozen and written down, and three new songs came in. Rise, Footprints and Hurt. Each method ran once.
L32: Three things went wrong, and each was written down before any score. The fret map for Rise sat one string too high. The handheld camera on Hurt needed a new tracker. And the folder names gave away the song titles.
L33: The big steps were the same. Silent video, fifteen. With note starts, fifty-one. With the audio's pitches, ninety-four.
L34: On choosing the string, the vision agent got ninety-nine notes in a hundred. The notes-only layout got ninety, the hand tracker ninety-three. Wrong strings went from fifty-six to five.
L35: On Footprints, every method was perfect. Almost all the layout's mistakes were on Rise, played up the neck, and the agent fixed nearly all of them. On Hurt, filmed on a shaky handheld camera, the hand tracker made things worse. The agent didn't.

## ch08 Checking the numbers

L36: Every score here was checked. Independent agents rewrote the scoring from the written rules, and worked out every score again, in three rounds.
L37: They found four faults in the scoring code. All were fixed, everything was scored again, and no conclusion changed.

## ch09 For the app

L38: These are small tests, nine songs, twenty seconds at a time. But for the app, a silent video on its own makes a poor tab.
L39: Once the audio has the notes, a vision agent watching the video is the best of the three ways tested to choose the string. And when it calls a note wrong, it's usually right, though it misses more than half of them.
L40: It costs about a quarter of a million tokens, the pieces of text a model reads and writes, for every twenty seconds of music.
L41: So the next test sends it only the passages where the cheap layout leaves the first few frets, and measures how much of the ninety-eight it keeps.
