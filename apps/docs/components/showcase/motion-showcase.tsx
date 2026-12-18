"use client";

import {
  Button,
  MOTION_PRESETS,
  Motion,
  type MotionPreset,
  MotionProvider,
} from "@goodlam/react";
import rulesDoc from "@goodlam/spec/examples/component-rules/motion.rules.json";
import { IconPlayerPlay } from "@tabler/icons-react";
import { useState } from "react";
import { muted, type RulesDoc, RulesSections } from "./primitive-shared";
import { RulesDownload } from "./rules-download";
import { ShowcaseSection } from "./ui";

const doc = rulesDoc as unknown as RulesDoc;

const COPY: Record<MotionPreset, string> = {
  fade: "Opacity only.",
  "scale-fade": "Opacity and a small scale.",
  "slide-up": "Rises into place.",
  "slide-down": "Drops into place.",
  collapse: "Height closes to zero.",
  press: "A short press scale.",
  popover: "The menu enter.",
  tooltip: "The hint enter.",
  "tabs-indicator": "The indicator travel.",
};

function PresetDemo({ preset }: { preset: MotionPreset }) {
  const [present, setPresent] = useState(true);
  return (
    <div className="rounded-[var(--gd-radius-12)] bg-(--gd-bg-color-index-1) p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <code className="text-sm">{preset}</code>
        <Button
          size="28"
          variant="ghost"
          onPress={() => setPresent((on) => !on)}
        >
          <IconPlayerPlay stroke={1.5} aria-hidden />
          {present ? "Exit" : "Enter"}
        </Button>
      </div>
      <Motion preset={preset} present={present}>
        <div className="rounded-[var(--gd-radius-8)] bg-(--gd-bg-color-default) px-3 py-2 text-sm text-(--gd-fg-color-default)">
          {COPY[preset]}
        </div>
      </Motion>
    </div>
  );
}

export function MotionShowcase() {
  const [reduce, setReduce] = useState(false);
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          Motion is the only animation API for product UI. Pass a preset name.
          Durations, easings, distances, and scales come from motion tokens. The
          public props do not accept a duration or an easing string.
        </p>
        <RulesDownload component="motion" rulesPage={false} />
        <div className="mt-4">
          <Button
            size="32"
            variant={reduce ? "accent" : "secondary"}
            onPress={() => setReduce((on) => !on)}
          >
            {reduce ? "Reduced motion on" : "Reduced motion off"}
          </Button>
        </div>
      </ShowcaseSection>
      <MotionProvider reduceMotion={reduce}>
        <ShowcaseSection title="Presets">
          <div className="grid gap-3 md:grid-cols-2">
            {MOTION_PRESETS.map((preset) => (
              <PresetDemo key={preset} preset={preset} />
            ))}
          </div>
        </ShowcaseSection>
      </MotionProvider>
      <RulesSections id="motion" doc={doc} />
    </>
  );
}
