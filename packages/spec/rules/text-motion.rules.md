# TextMotion

Use @goodlam/react TextMotion only for a short, nonessential editorial title. Default to static text. Pass a string and an effect. Increment play for a single reveal. The component leaves strings over 120 UTF-16 units static. It inherits the existing typography.

## Choosing an effect

- blur-reveal or slide-up for an editorial entrance. Use words-stagger only when word order matters.
- highlight emphasizes one phrase. shimmer and gradient-wave are brief color accents on promotional copy.
- special and randomized are for playful release titles only. Never obscure a fact, a price, or a call to action.
- marquee rolls one phrase once. signature wipes across the existing lettering without changing the typeface.

## Forbidden

### `text-motion-effects` — STRICT · accepted

Use only the named effect values. Keep the final text static when reduced motion is enabled. Never pass custom timing, palette or easing values.

Keep controls, errors, instructions, lyrics, scores and live status static. Do not layer effects or re-trigger on scroll. If the task requires a nonstandard effect, stop and ask. Use motion.duration.slow as the timing unit, motion.duration.base for staggered segments, motion.easing.standard and fg.color.brand. Check both themes, long titles, replay during playback and reduced motion.

## Timing

Use one slow interval for blur-reveal and slide-up, two for highlight, signature and marquee, three for shimmer and gradient-wave. For special, randomized and words-stagger, distribute segment starts over one slow interval and allow one base interval to finish. Do not loop.

## Additional reveal choices

- kinetic-center-build keeps each growing phrase centered. Use 2–6 words on one left-to-right line. If they wrap, show static text. Space word entrances one slow interval apart and let the last word settle over one base interval.
- line-by-line-slide brings in each line from the left. mask-reveal-up clips the rise to each line. Supply 2–4 nonempty lines separated by newlines.
- depth-parallax-words adds blur and scale for a spatial title. spring-scale-in uses the emphasized easing for a playful word entrance.
- per-character-rise follows reading order. stagger-from-center starts at the middle. stagger-from-edges starts at both ends. Use typewriter for discrete steps or wave to keep all letters visible. Limit these five effects to 32 non-space graphemes. Avoid splitting joining scripts.
- For these line, word and letter sequences, distribute starts over one slow interval and allow one base interval to finish. Typewriter distributes discrete reveals over the combined interval. Never add a cursor, loop or automatic scroll trigger.
