"use client";
import {
  Button,
  TEXT_EFFECTS,
  type TextEffect,
  TextMotion,
  useReducedMotion,
} from "@goodlam/react";
import { useState } from "react";
import { RulesDownload } from "./rules-download";
import { ShowcaseSection } from "./ui";

const examples: Record<TextEffect, [string, string]> = {
  "kinetic-center-build": ["Kinetic center build", "Sound in motion"],
  "line-by-line-slide": ["Line by line slide", "Live from\nthe studio"],
  "mask-reveal-up": ["Mask reveal up", "Meet your\nnext release"],
  "depth-parallax-words": ["Depth parallax words", "Every sound tells a story"],
  "spring-scale-in": ["Spring scale in", "Find the hook"],
  "per-character-rise": ["Per character rise", "After midnight"],
  "stagger-from-center": ["Stagger from center", "Studio Sessions"],
  "stagger-from-edges": ["Stagger from edges", "Signal / Noise"],
  typewriter: ["Typewriter", "Listen closer"],
  wave: ["Wave", "Out now"],
  "blur-reveal": ["Blur reveal", "Meet your next release"],
  special: ["Special text", "Signal / Noise"],
  shimmer: ["Shimmer", "Listen closer"],
  highlight: ["Highlighted text", "Find the hook"],
  "slide-up": ["Slide up", "Out now"],
  marquee: ["Text marquee", "Live from the studio"],
  "words-stagger": ["Words stagger", "Every sound tells a story"],
  signature: ["Signature", "Studio Sessions"],
  randomized: ["Randomized text", "After midnight"],
  "gradient-wave": ["Gradient wave", "Sound in motion"],
};
function Preview({ effect }: { effect: TextEffect }) {
  const [play, setPlay] = useState(0);
  const reduced = useReducedMotion();
  const [title, text] = examples[effect];
  return (
    <section className="flex min-w-0 flex-col gap-4 border-b border-(--gd-bg-color-index-4) py-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-medium">{title}</h2>
        <Button
          variant="secondary"
          size="32"
          aria-label={`Replay ${title}`}
          isDisabled={reduced}
          onPress={() => setPlay((p) => p + 1)}
        >
          Replay
        </Button>
      </div>
      <div className="flex min-h-24 items-center justify-center rounded-(--gd-card-radius-compact) bg-(--gd-bg-color-index-1) px-4 text-center text-(length:--gd-typography-size-heading-lg) font-semibold text-(--gd-fg-color-default)">
        <TextMotion effect={effect} play={play}>
          {text}
        </TextMotion>
      </div>
    </section>
  );
}
export function TextMotionShowcase() {
  const reduced = useReducedMotion();
  return (
    <ShowcaseSection>
      {reduced && (
        <p role="status">Reduced motion is on. The final text stays visible.</p>
      )}
      <div className="grid min-w-0 grid-cols-1 gap-x-6 md:grid-cols-2">
        {TEXT_EFFECTS.map((effect) => (
          <Preview key={effect} effect={effect} />
        ))}
      </div>
      <h2 className="mt-8 font-semibold">Usage</h2>
      <p className="my-3 text-sm">
        Use one effect on a short editorial title. Keep controls, data, status
        messages and instructions static. Increment play to replay once. Use
        Kinetic center build for two to six words on a single line. Separate
        lines with a newline for line and mask effects. Letter effects work best
        on short titles. Signature reveals the existing lettering. Marquee moves
        one line once.
      </p>
      <RulesDownload component="text-motion" rulesPage={false} />
    </ShowcaseSection>
  );
}
