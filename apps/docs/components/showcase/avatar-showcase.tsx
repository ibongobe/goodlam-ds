"use client";

import { Avatar, AvatarGroup } from "@goodlam/react";
import avatarRules from "@goodlam/spec/examples/component-rules/avatar.rules.json";
import groupRules from "@goodlam/spec/examples/component-rules/avatar-group.rules.json";
import { IconUsers } from "@tabler/icons-react";
import TokenBTC from "@web3icons/react/icons/tokens/TokenBTC";
import TokenETH from "@web3icons/react/icons/tokens/TokenETH";
import TokenSOL from "@web3icons/react/icons/tokens/TokenSOL";
import TokenTON from "@web3icons/react/icons/tokens/TokenTON";
import TokenUSDT from "@web3icons/react/icons/tokens/TokenUSDT";
import {
  CodeBlock,
  comp,
  ModesPreview,
  MotionNote,
  muted,
  PropsTable,
  type RulesDoc,
  RulesSections,
  StylesTable,
} from "./primitive-shared";
import { ShowcaseSection } from "./ui";

const SIZES = ["20", "24", "28", "32", "40", "48", "64", "128"] as const;
const PEOPLE = ["Anna", "Boris", "Chen", "Dina", "Egor", "Fay", "Gleb"];

function Types({ size = "40" as const }: { size?: "40" }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Avatar
        type="image"
        name="Aurora team"
        src="/avatars/aurora.png"
        size={size}
      />
      <Avatar type="text" name="Evgeny" color="accent" size={size} />
      <Avatar type="text" name="Maria" size={size} />
      <Avatar
        type="icon"
        name="Team"
        color="accent"
        icon={<IconUsers stroke={1.5} />}
        size={size}
      />
      <Avatar
        type="icon"
        name="Guests"
        icon={<IconUsers stroke={1.5} />}
        size={size}
      />
      <Avatar
        type="crypto"
        name="Bitcoin"
        icon={<TokenBTC variant="background" />}
        size={size}
      />
      <Avatar
        type="crypto"
        name="Ethereum"
        icon={<TokenETH variant="background" />}
        size={size}
      />
    </div>
  );
}

function Demo() {
  return (
    <div className="flex flex-col gap-4">
      <Types />
      <AvatarGroup aria-label="Project members" size="32">
        {PEOPLE.map((n, i) => (
          <Avatar key={n} name={n} color={i % 2 ? "secondary" : "accent"} />
        ))}
      </AvatarGroup>
      <AvatarGroup aria-label="Portfolio" size="32">
        <Avatar
          type="crypto"
          name="Bitcoin"
          icon={<TokenBTC variant="background" />}
        />
        <Avatar
          type="crypto"
          name="Ethereum"
          icon={<TokenETH variant="background" />}
        />
        <Avatar
          type="crypto"
          name="Solana"
          icon={<TokenSOL variant="background" />}
        />
        <Avatar
          type="crypto"
          name="Toncoin"
          icon={<TokenTON variant="background" />}
        />
      </AvatarGroup>
    </div>
  );
}

export function AvatarShowcase() {
  return (
    <>
      <ShowcaseSection>
        <p className="mb-4 text-sm" style={muted}>
          The real <code>@goodlam/react</code> Avatar and AvatarGroup, styled
          only by <code>--gd-avatar-*</code> variables. {comp("avatar").notes}{" "}
          {comp("avatar-group").notes} Component status: placeholder.
        </p>
        <Demo />
        <div className="mt-6 text-xs" style={muted}>
          Sizes 20 / 24 / 28 / 32 / 40 / 48 / 64 / 128
        </div>
        <div className="mt-2 flex flex-wrap items-end gap-3">
          {SIZES.map((size) => (
            <Avatar key={size} name={`Size ${size}`} color="accent" size={size}>
              A
            </Avatar>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-end gap-6">
          {SIZES.map((size) => (
            <AvatarGroup key={size} aria-label={`Group ${size}`} size={size}>
              <Avatar name="Aurora" type="image" src="/avatars/aurora.png" />
              <Avatar name="Sunset" type="image" src="/avatars/sunset.png" />
              <Avatar name="Forest" type="image" src="/avatars/forest.png" />
              <Avatar
                type="crypto"
                name="Tether"
                icon={<TokenUSDT variant="background" />}
              />
              <Avatar name="Egor" />
              <Avatar name="Fay" />
            </AvatarGroup>
          ))}
        </div>
      </ShowcaseSection>
      <ModesPreview>
        <Demo />
      </ModesPreview>
      <ShowcaseSection title="Crypto icons">
        <p className="text-sm" style={muted}>
          Coins come from <code>@web3icons/react</code> (MIT, per-icon imports,
          variant <code>background</code>), passed as <code>icon</code>. The
          Avatar does not bundle a coin set. Coin logos remain the trademarks of
          their projects. Proposal: alternative{" "}
          <code>cryptocurrency-icons</code> (CC0) is unmaintained since 2022.
        </p>
      </ShowcaseSection>
      <StylesTable id="avatar" />
      <StylesTable id="avatar-group" />
      <MotionNote>
        The image fades in when it loads with <code>avatar.transition.*</code>{" "}
        (emphasized easing: appearance). Nothing else moves.
      </MotionNote>
      <RulesSections
        id="avatar"
        doc={avatarRules as unknown as RulesDoc}
        examples={{
          "avatar-tokens-only": {
            do: <Avatar name="Evgeny" color="accent" size="40" />,
          },
        }}
      />
      <RulesSections
        id="avatar-group"
        doc={groupRules as unknown as RulesDoc}
        examples={{
          "avatar-group-max": {
            do: (
              <AvatarGroup aria-label="Members">
                {PEOPLE.map((n) => (
                  <Avatar key={n} name={n} />
                ))}
              </AvatarGroup>
            ),
          },
        }}
      />
      <CodeBlock
        code={`import { Avatar, AvatarGroup } from "@goodlam/react";
import TokenBTC from "@web3icons/react/icons/tokens/TokenBTC";

<Avatar name="Anna Petrova" type="image" src="/anna.jpg" size="40" />
<Avatar name="Evgeny" color="accent" />
<Avatar type="crypto" name="Bitcoin" icon={<TokenBTC variant="background" />} />

<AvatarGroup aria-label="Project members" size="32">
  {members.map((m) => <Avatar key={m.id} name={m.name} type="image" src={m.photo} />)}
</AvatarGroup>`}
      />
      <PropsTable
        rows={[
          ["size", '"20" … "128"', '"32"', "Eight sizes (t62u)."],
          [
            "type",
            '"image" | "icon" | "text" | "crypto"',
            '"text"',
            "Content type.",
          ],
          [
            "color",
            '"accent" | "secondary"',
            '"secondary"',
            "Icon / text background.",
          ],
          ["name", "string", "—", "Accessible name and letter fallback."],
          [
            "src / icon / children",
            "—",
            "—",
            "Image URL, icon or coin element, letter.",
          ],
          [
            "AvatarGroup size / max / aria-label",
            "—",
            '"32" / 5',
            "Up to 5 circles; the last is +N.",
          ],
        ]}
      />
    </>
  );
}
