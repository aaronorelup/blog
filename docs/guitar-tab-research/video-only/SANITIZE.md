# What the attempts were allowed to see

The six handoff videos (audio stream already removed) were checked before any attempt saw them.

How: 20 frames spread evenly over each whole video, viewed as a grid; three larger frames per song; ffmpeg scene
detection (`select='gt(scene,0.25)'`) for camera cuts; full-resolution crops wherever paper or text could appear.

Found and done:

| Song | Found | Done |
|---|---|---|
| boats | black boxes already over the lesson's captions (kept). Sheet music on a stand at the bottom of the frame in four of the six camera shots; it is seen from behind and no symbol on it is legible, even at full resolution | blacked out anyway, one box per shot: x 770-1920, y 985-1080 before 54.68 s and 56.72-58.68 s; x 620-1920, y 620-1080 for 54.68-56.72 s (close-up); x 950-1920, y 835-1080 from 58.68 s |
| tuning | a fade-in from black with a thin white bar (0-2.5 s) and an end card from 183.0 s naming the publisher's website | whole frame blacked for t < 2.5 s and t >= 183.0 s |
| september, standard | black boxes already over a title and over an upper-right corner (kept) | nothing |
| capo, closer | nothing but hands, neck and body | nothing |

No tab, note name, chord name or caption is visible in any checked frame of the videos the attempts used.
capo, closer, september and standard were used byte for byte; boats and tuning were re-encoded with the masks
(H.264, CRF 17). The 20-second clips given to the vision agents were cut from these clean videos (H.264, CRF 16).
