# SPEC: ชิกะพาเที่ยวโอซาก้า (story1)

Source of truth for words, order and timing: `storyboard/scenes.js` (23 scenes, 260 s). Art kit: `storyboard/art.js`. Real photos: `storyboard/photos.js`. Voice: `audio/vo/NN.mp3`.

GOAL:    A CHEER customer finishes the film knowing the 8 days at a glance, smiling at Shika, and scans the QR to read the full programme.
OUTPUT:  HyperFrames, 1080 x 1920 (9:16), 30 fps.
TIME:    260 s x 30 = 7800 frames. Narration is the clock: each scene = 0.5 s lead-in + voice + 1 s beat (scene 23 credits: 3 s, no voice).
LOOK:    The reference clip's mascot style. Flat pastel fills, ink #2a2622 outlines 4 px at 360 px width (12 px at 1080), round joins; no gradients except the sky's two stops.
         Sky day #6ec6f0 to #d3f0fb, dusk #ee7f58 to #ffd99a, night #1b2252 to #3d3f88; grass #8fd56a; street #cfc8bf.
         Accent: banner yellow #ffe14d with lime border #c6f04a, only on the opening title and "ゴール!"; stamp red #d62828 only on the Day Stamp.
         Type: Mali 700 (Thai and Latin) for on-screen place names, 64 px; Mochiy Pop One for Japanese sound words, 90 px, white with a 16 px ink stroke, tilted 8 degrees.
         Medium: hand-drawn cartoon on paper. No outline boil: Boy found the whole-frame jitter tiring (2026-12-09); backgrounds stay still, only characters and props move.
         Real photos appear only inside a white polaroid (24 px border, 70 px caption strip, a yellow tape strip), tilted 4 degrees, over the scene dimmed to 45%.
OBJECTS: Shika (tan deer girl, nub antlers, white spots, pink blush); the seven Travel Party blobs (Young Trio in bright hoodies, Grown-ups in coats and scarves);
         each landmark as drawn in art.js (castle, torii tunnel, pagoda, Port Tower, lion head...); the stamp book with 8 dashed circles; the polaroid; the suitcase; the QR card.
MOTION:  Enter: back.out(1.6) over 12 frames (springy, playful). Move: power2.inOut. Exit: power2.in over 8 frames. Camera: a 3% push-in across each scene on sine.inOut.
         Shika acts: anticipation squash (scaleY 0.9, 4 frames), pop (scaleY 1.08), settle (8 frames). Head leads, arms follow 3 frames later. Idle blink every 2.5-4 s (seeded), 3-frame close.
         The party never moves in unison: each blob starts 2-4 frames after the previous one.
         Polaroid: drops in from 120 px above with a 6 degree overshoot, holds 2.5 s, flicks out to the side in 8 frames. Day Stamp: slams in from scale 1.6 to 1 in 6 frames, 2 px shake.
SHOTS:   One shot per scene in scenes.js order. Per scene: landmark lands first (0-0.4 s), the party staggers in (0.3-0.8 s), Shika enters with her pose (0.6 s),
         the sound word pops on the gag beat, polaroid cards play during the narration, the Day Stamp lands in the last second of the day's final scene.
         Hand-off: a whip pan (whoosh) between days; a hard cut inside a day. Scene 21 ends on the "ゴール!" banner; 22 opens the suitcase; 23 credits on night sky.
SOUND:   Voice 1.0. Music bed 0.14 under voice: cute ukulele and xylophone, about 110 bpm, from the opening to scene 16; Christmas sleigh-bell version from scene 17 (Christmas Eve) to the end.
         Effects on one lane, 3-6 dB over the bed, peak one frame after the picture: pop (sound word, stamp), whoosh (day change, polaroid exit), two or three takes rotated.
VERTICAL: Nothing to read in the top 168 px; every word between 168 and 1330 px; below 1330 px only ground and feet.
BANNED:  outline boil or any whole-frame jitter; dark void grounds; glow, neon bloom, particles; purple or blue gradients; glass cards; everything fading in at once; text drifting while read;
         corner labels and borders; the logo docked in a corner; any other brand's characters or logos (no Mario, Pokémon, Glico, Kani Doraku crab); prices and clock times.
QA:      Frame 0 (Shika already on screen, the hook), each day's first frame, every polaroid at its hold, each stamp landing, scene 21's banner, scene 22's QR, the last frame.
