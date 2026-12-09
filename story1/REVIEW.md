# story1 review: Osaka 2026 cartoon video

Full cut: 257 s (4:17), 1080x1920, 22 scenes, Shika voice (Achernar), BGM, photo polaroids. Final loudness -14 LUFS.

## Checked
- `hyperframes check`: 0 errors. Layout/contrast checks pass except the warnings below.
- Snapshots of the pilot scenes, scene 11 and scene 16.
- Loudness measured on the render, then normalised to -14 LUFS.

## Defects found by Boy (full-video review) and fixes
| Time | Problem | Fix |
|---|---|---|
| 0:13 (scene 2) | Shika slid in late from the right edge, so she was cut off at that moment. | Slide-in moved to 0.6 s, finishes well before 0:13. |
| 3:03-3:10 (scene 16) | Leftmost runners (and Shika at her start) were clipped at the left edge. | Cast positions in `storyboard/art.js` (`CAST.run`) moved inward; Shika starts at x=-95 instead of -120. |

Both were confirmed on snapshots after the fix. Not re-watched in motion.

## Known warnings (left as is)
- Safe-zone: sign text "ほんもの!" (scenes 9, 11) and the Gion caption in scene 13.
- Low contrast on the "Meriken Park & Harborland" caption.

## Not checked
- Music loop seams and the Christmas-bed switch at 190 s (listened to nobody yet).
- Full-motion viewing of the final file after the fixes; only stills.
- Final MP4 is 43.8 MB, above the 30 MiB phone upload limit.
