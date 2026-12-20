"use client";
import { Button, TextMotion, useReducedMotion } from "@goodlam/react";
import {
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconCopy,
  IconFileMusic,
  IconMinus,
  IconMoon,
  IconPlus,
  IconRobot,
  IconSearch,
  IconSun,
  IconUpload,
  IconX,
} from "@tabler/icons-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { useDsAppearance } from "../ds-appearance";
import items from "./items.json";
import "./pro.css";

const url = "https://goodlam-ds.vercel.app/docs";
const albums = ["Aurora", "Forest", "Sunset"];
const groups = [
  "All",
  "Controls",
  "Actions",
  "Navigation",
  "Feedback",
  "Media",
  "Data",
  "Agents",
];
function Act({
  children,
  go,
  disabled = false,
  primary = false,
  label,
}: {
  children: ReactNode;
  go: () => void;
  disabled?: boolean;
  primary?: boolean;
  label?: string;
}) {
  return (
    <Button
      size="36"
      variant={primary ? "accent" : "secondary"}
      onPress={go}
      aria-label={label}
      isDisabled={disabled}
    >
      {children}
    </Button>
  );
}
function Cover({ i = 0 }: { i?: number }) {
  return (
    // biome-ignore lint/performance/noImgElement: Small local artwork.
    <img
      width="80"
      height="80"
      alt={`${albums[i]} artwork`}
      src={`/avatars/${albums[i].toLowerCase()}.png`}
    />
  );
}
function Track() {
  return (
    <div className="pr-row">
      <Cover />
      <div>
        <b>Aurora</b>
        <div className="pr-sub">Studio Sessions · 01</div>
      </div>
    </div>
  );
}
function Overlay({ id }: { id: number }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [done, set] = useState(false);
  const title =
    id === 53
      ? "Artwork preview"
      : id === 24
        ? "Track details"
        : "Archive this track?";
  return (
    <>
      <Act go={() => ref.current?.showModal()}>
        {id === 53
          ? "Watch preview"
          : id === 24
            ? "View details"
            : done
              ? "Archived · review"
              : "Archive track"}
      </Act>
      <dialog
        className={id === 24 ? "pr-drawer" : ""}
        aria-label={title}
        ref={ref}
        onClose={() => ref.current?.querySelector("video")?.pause()}
      >
        <div className="pr-column">
          <strong>{title}</strong>
          {id === 53 ? (
            <video
              controls
              preload="none"
              poster="/avatars/aurora.png"
              src="/pro/study.mp4"
            >
              <track
                kind="captions"
                src="/pro/study.vtt"
                srcLang="en"
                label="English"
                default
              />
            </video>
          ) : (
            <Track />
          )}
          {id === 24 && <span>Single · Instrumental · 2026</span>}
          <div className="pr-row">
            <Act go={() => ref.current?.close()}>
              {id === 23 ? "Cancel" : "Close"}
            </Act>
            {id === 23 && (
              <Act
                primary
                go={() => {
                  set(!done);
                  ref.current?.close();
                }}
              >
                {done ? "Restore" : "Archive"}
              </Act>
            )}
          </div>
        </div>
      </dialog>
    </>
  );
}
function Menu({ context }: { context: boolean }) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, set] = useState(false);
  const [result, choose] = useState("Aurora");
  const menu = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (open) menu.current?.querySelector("button")?.focus();
  }, [open]);
  function close() {
    set(false);
    trigger.current?.focus();
  }
  return (
    <div className="pr-row">
      <span aria-live="polite">{result}</span>
      <button
        className="pr-option"
        type="button"
        onContextMenu={(e) => {
          if (context) {
            e.preventDefault();
            set(true);
          }
        }}
        ref={trigger}
        aria-haspopup="menu"
        aria-expanded={open}
        onKeyDown={(e) => {
          if (
            e.key === "ArrowDown" ||
            e.key === "ContextMenu" ||
            (e.shiftKey && e.key === "F10")
          ) {
            e.preventDefault();
            set(true);
          }
        }}
        onClick={() => set(!open)}
      >
        Actions ▾
      </button>
      {open && (
        <div
          onBlur={(e) => {
            if (
              e.relatedTarget !== trigger.current &&
              !e.currentTarget.contains(e.relatedTarget)
            )
              set(false);
          }}
          role="menu"
          aria-label="Track actions"
          className="pr-options"
          ref={menu}
          onKeyDown={(e) => {
            if (e.key === "Escape") close();
            if (["ArrowUp", "ArrowDown"].includes(e.key)) {
              e.preventDefault();
              const buttons = Array.from(
                e.currentTarget.querySelectorAll("button"),
              );
              buttons[
                (buttons.indexOf(e.target as HTMLButtonElement) +
                  (e.key === "ArrowUp" ? -1 : 1) +
                  buttons.length) %
                  buttons.length
              ].focus();
            }
          }}
        >
          {["Add to queue", "Save track"].map((x, i) => (
            <button
              type="button"
              key={x}
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                choose(i ? "Saved" : "Queued");
                close();
              }}
            >
              {x}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
function Choice({ id, options }: { id: number; options: string[] }) {
  return (
    <fieldset
      aria-label={id === 43 ? "View" : id === 11 ? "Color role" : "Agent"}
    >
      {options.map((x, i) => (
        <label key={x}>
          <input type="radio" name={`pro-${id}`} defaultChecked={!i} />
          {id === 11 && (
            <span style={{ color: `var(--gd-fg-color-${x.toLowerCase()})` }}>
              ●{" "}
            </span>
          )}
          {x}
        </label>
      ))}
    </fieldset>
  );
}
function Demo({ id }: { id: number }) {
  const { theme, setTheme } = useDsAppearance();
  const reduce = useReducedMotion();
  const [on, toggle] = useState(false);
  const [n, set] = useState([21, 49, 51].includes(id) ? 64 : id === 44 ? 3 : 0);
  const [msg, write] = useState("");
  const [value, input] = useState("");
  const flip = () => toggle(!on);
  const i = n % 3;
  const seek = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    if (on && !reduce && id === 14) {
      const timer = setInterval(() => set((x) => x + 1), 2400);
      return () => clearInterval(timer);
    }
  }, [on, id, reduce]);
  useEffect(() => {
    if (id === 45) toggle(localStorage.getItem("gd-pro-dismissed") === "yes");
  }, [id]);
  const pager = (
    <div className="pr-row">
      <Act label="Previous" go={() => set(n + 2)}>
        <IconChevronLeft />
      </Act>
      <span aria-live="polite">{i + 1} / 3</span>
      <Act label="Next" go={() => set(n + 1)}>
        <IconChevronRight />
      </Act>
    </div>
  );
  const decision = (label: string) => (
    <>
      {msg ? (
        <div className="pr-row">
          <span role="status">{msg}</span>
          <Act go={() => write("")}>Reset</Act>
        </div>
      ) : (
        <div className="pr-row">
          <Act go={() => write("Rejected")}>Reject</Act>
          <Act primary go={() => write("Approved locally")}>
            {label}
          </Act>
        </div>
      )}
    </>
  );
  const audio = (
    <audio
      controls
      preload="none"
      src="/pro/tone.mp3"
      aria-label="Six second sample tone"
    >
      <track kind="captions" srcLang="en" label="Instrumental" />
    </audio>
  );
  const details = (
    <details>
      <summary>Release details</summary>Studio Sessions · Single · 2026
    </details>
  );
  switch (id) {
    case 8:
      return (
        <>
          <span>goodlam-ds.vercel.app/docs</span>
          <Act
            go={async () => {
              try {
                await navigator.clipboard.writeText(url);
                write("Copied");
              } catch {
                write("Select the link and copy manually");
              }
            }}
          >
            {msg === "Copied" ? <IconCheck /> : <IconCopy />} Copy link
          </Act>
          <span role="status">{msg}</span>
        </>
      );
    case 9:
      return (
        <div className="pr-row" role="status">
          <span className="pr-spin" />
          Processing audio
        </div>
      );
    case 10:
      return (
        <>
          <b>Weekly plays</b>
          <div className="pr-bars">
            {[42, 64, 33, 78, 56, 94, 71].map((x, k) => (
              <button
                type="button"
                key={x}
                aria-label={`Day ${k + 1}, ${x} plays`}
                onFocus={() => write(`Day ${k + 1} · ${x} plays`)}
                onClick={() => write(`Day ${k + 1} · ${x} plays`)}
                style={{ height: `${x}%` }}
              />
            ))}
          </div>
          <span>{msg || "438 plays"}</span>
          <details>
            <summary>Daily counts</summary>
            <table>
              <tbody>
                <tr>
                  {[42, 64, 33, 78, 56, 94, 71].map((x, k) => (
                    <th key={x}>D{k + 1}</th>
                  ))}
                </tr>
                <tr>
                  {[42, 64, 33, 78, 56, 94, 71].map((x) => (
                    <td key={x}>{x}</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </details>
        </>
      );
    case 11:
      return <Choice id={id} options={["Default", "Brand", "Secondary"]} />;
    case 12:
      return (
        <>
          <Track />
          {audio}
        </>
      );
    case 13:
      return (
        <>
          {/* biome-ignore lint/performance/noImgElement: Local source dimensions and direct SVG preview. */}
          <img
            className="pr-qr"
            width="112"
            height="112"
            src="/pro/docs.svg"
            alt="Scan to open Goodlam docs"
          />
          <a href={url}>Open documentation</a>
        </>
      );
    case 14:
      return (
        <>
          <strong>
            {albums[i]} · {albums[(i + 1) % 3]}
          </strong>
          {pager}
          <Act disabled={reduce} go={flip}>
            {on ? "Pause" : "Auto advance"}
          </Act>
        </>
      );
    case 15:
      return (
        <div
          className="pr-tilt"
          onPointerMove={(e) => {
            if (reduce || e.pointerType !== "mouse") return;
            const r = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.transform =
              "perspective(500px) rotateY(" +
              ((e.clientX - r.left) / r.width - 0.5) * 12 +
              "deg)";
          }}
          onPointerLeave={(e) => {
            e.currentTarget.style.transform = "";
          }}
        >
          <Cover i={2} />
        </div>
      );
    case 16:
      return (
        <>
          <label>
            Sample password
            <input type={on ? "text" : "password"} value="demo-only" readOnly />
          </label>
          <Act go={flip}>{on ? "Hide" : "Show"} password</Act>
        </>
      );
    case 17:
      return (
        <>
          <strong>
            <TextMotion effect="kinetic-center-build" play={n}>
              Sound in motion
            </TextMotion>
          </strong>
          <Act disabled={reduce} go={() => set(n + 1)}>
            Replay
          </Act>
        </>
      );
    case 18:
      return (
        <>
          <Track />
          {on ? audio : <Act go={flip}>Load audio preview</Act>}
          <a href="/pro/tone.mp3">Open sample</a>
        </>
      );
    case 19:
      return (
        <>
          {details}
          <details>
            <summary>Credits</summary>Music and production · Studio Sessions
          </details>
        </>
      );
    case 20: {
      const read = (f?: File) => {
        if (f)
          write(
            f.type.startsWith("audio/")
              ? f.name
              : "Choose an audio file instead",
          );
      };
      return (
        <>
          <label
            className="pr-drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              read(e.dataTransfer.files[0]);
            }}
          >
            <IconUpload /> Drop or choose audio
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => read(e.target.files?.[0])}
            />
          </label>
          <span role="status">{msg || "Local preview only"}</span>
        </>
      );
    }
    case 21:
    case 51:
      return (
        <>
          {id === 21 ? (
            <progress aria-label="Upload" max={100} value={n} />
          ) : (
            <svg width="86" height="86" viewBox="0 0 80 80" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="var(--gd-bg-color-index-4)"
                strokeWidth="6"
              />
              <circle
                cx="40"
                cy="40"
                r="34"
                fill="none"
                stroke="var(--gd-fg-color-brand)"
                strokeWidth="6"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray={`${n} 100`}
                transform="rotate(-90 40 40)"
              />
            </svg>
          )}
          <Act go={() => set(n === 100 ? 0 : Math.min(100, n + 12))}>
            {n === 100 ? "Reset" : "Upload"} · {n}%
          </Act>
        </>
      );
    case 22:
      return (
        <>
          <div className="pr-row">
            {["Audio", "Details", "Review"].map((x, k) => (
              <span key={x} aria-current={k === n ? "step" : undefined}>
                {k < n ? "✓" : k + 1} {x}
              </span>
            ))}
          </div>
          <div className="pr-row">
            <Act disabled={!n} go={() => set(n - 1)}>
              Back
            </Act>
            <Act primary go={() => set((n + 1) % 3)}>
              {n === 2 ? "Restart" : "Continue"}
            </Act>
          </div>
        </>
      );
    case 23:
    case 24:
    case 53:
      return <Overlay id={id} />;
    case 25:
      return (
        <div className="pr-row">
          <span role="status">{on ? "Track archived" : "Aurora"}</span>
          <Act go={flip}>{on ? "Undo" : "Archive"}</Act>
        </div>
      );
    case 26:
    case 27:
      return <Menu context={id === 26} />;
    case 28:
      return (
        <>
          {on ? (
            <Track />
          ) : (
            <div
              className="pr-placeholder"
              role="status"
              aria-label="Loading track"
            />
          )}
          <Act go={flip}>{on ? "Reset" : "Show loaded"}</Act>
        </>
      );
    case 29:
      return (
        <nav aria-label="Breadcrumb">
          <a href="/docs">Docs</a> / <a href="/docs/pro">Pro</a> /{" "}
          <span aria-current="page">Breadcrumb</span>
        </nav>
      );
    case 30:
      return (
        <>
          <b>{albums[n]}</b>
          <div className="pr-row">
            <Act disabled={!n} go={() => set(n - 1)}>
              Previous
            </Act>
            {n + 1} / 3
            <Act disabled={n === 2} go={() => set(n + 1)}>
              Next
            </Act>
          </div>
        </>
      );
    case 31:
      return (
        <>
          <label>
            Sample code
            <input
              inputMode="numeric"
              autoComplete="off"
              placeholder="000000"
              value={value}
              onChange={(e) =>
                input(e.target.value.replace(/\D/g, "").slice(0, 6))
              }
            />
          </label>
          <span role="status">
            {value.length === 6 ? "Complete" : `${value.length} of 6 digits`}
          </span>
        </>
      );
    case 32:
      return (
        <>
          <strong className="pr-count" key={n}>
            {(1842 + n).toLocaleString("en-US")} plays
          </strong>
          <Act go={() => set(n + 10)}>Add 10 plays</Act>
        </>
      );
    case 33:
      return (
        <>
          <audio
            ref={seek}
            preload="metadata"
            src="/pro/tone.mp3"
            onTimeUpdate={(e) => set(e.currentTarget.currentTime)}
            onEnded={() => toggle(false)}
          >
            <track kind="captions" srcLang="en" label="Instrumental" />
          </audio>
          <input
            aria-label="Playback position"
            type="range"
            min="0"
            max="6"
            step=".1"
            value={n}
            onChange={(e) => {
              if (seek.current)
                seek.current.currentTime = Number(e.target.value);
              set(Number(e.target.value));
            }}
          />
          <Act
            go={() => {
              if (!seek.current) return;
              if (on) seek.current.pause();
              else seek.current.play().catch(() => toggle(false));
              flip();
            }}
          >
            {on ? "Pause" : "Play"} · {n.toFixed(1)} / 6 s
          </Act>
        </>
      );
    case 34:
      return (
        <>
          {/* biome-ignore lint/performance/noImgElement: Local source dimensions and direct SVG preview. */}
          <img
            src="/avatars/forest.png"
            width="80"
            height="80"
            alt="Forest artwork"
            onLoad={(e) =>
              write(
                e.currentTarget.naturalWidth +
                  " × " +
                  e.currentTarget.naturalHeight +
                  " px",
              )
            }
          />
          <b>Forest.png</b>
          {msg}
        </>
      );
    case 35:
      return (
        <>
          <div className="pr-stack">
            <Cover i={(i + 1) % 3} />
            <Cover i={i} />
          </div>
          {pager}
        </>
      );
    case 36:
      return (
        <>
          <b>You · Review my release</b>
          <span>
            Assistant · Audio is ready. Add artwork before publishing.
          </span>
          <Act go={() => write("How do I add artwork?")}>Suggest follow-up</Act>
          {msg && (
            <input
              aria-label="Draft reply"
              value={msg}
              onChange={(e) => write(e.target.value)}
            />
          )}
        </>
      );
    case 37:
      return (
        <>
          <textarea
            aria-label="Prompt"
            placeholder="Describe the edit…"
            value={value}
            onChange={(e) => input(e.target.value)}
          />
          <Act disabled={!value.trim() && !on} go={flip}>
            {on ? "Stop preview" : "Preview request"}
          </Act>
          {on && <span role="status">Simulating request locally</span>}
        </>
      );
    case 38:
      return (
        <>
          <div role="status" className="pr-row">
            {n === 0 && <span className="pr-spin" />}
            {["Checking audio", "Stopped", "Complete"][n]}
          </div>
          <div className="pr-row">
            <Act go={() => set(n ? 0 : 1)}>{n ? "Restart" : "Stop"}</Act>
            {!n && <Act go={() => set(2)}>Finish</Act>}
          </div>
        </>
      );
    case 39:
      return (
        <>
          <b>Release check · 2 of 2</b>
          <details>
            <summary>✓ Audio inspected</summary>Duration confirmed
          </details>
          <details>
            <summary>✓ Artwork inspected</summary>PNG file found
          </details>
        </>
      );
    case 40:
      return (
        <>
          <span>Track title · Metadata</span>
          <s>Aurora final v2</s>
          <b>Aurora</b>
          {decision("Accept")}
        </>
      );
    case 41:
      return (
        <>
          <Choice id={id} options={["Editor", "Reviewer"]} />
          <meter aria-label="Context used" min={0} max={100} value={32} />
          32% of context used
        </>
      );
    case 42:
      return (
        <div className="pr-row">
          <IconRobot />
          <b>Studio assistant</b> AI
        </div>
      );
    case 43:
      return <Choice id={id} options={["Tracks", "Albums"]} />;
    case 44:
      return (
        <>
          <label htmlFor="pr-count">Tracks · 1–12</label>
          <div className="pr-row">
            <Act
              label="Decrease tracks"
              disabled={n <= 1}
              go={() => set(n - 1)}
            >
              <IconMinus />
            </Act>
            <input
              type="number"
              id="pr-count"
              min={1}
              max={12}
              value={n || ""}
              onBlur={() => set(n || 1)}
              onChange={(e) =>
                set(
                  Math.min(12, Math.max(0, Math.floor(Number(e.target.value)))),
                )
              }
            />
            <Act
              label="Increase tracks"
              disabled={n >= 12}
              go={() => set(n + 1)}
            >
              <IconPlus />
            </Act>
          </div>
        </>
      );
    case 45:
      return (
        <div className="pr-row">
          {!on && "Studio maintenance · Sunday"}
          <Act
            label={on ? "Restore notice" : "Dismiss notice"}
            go={() => {
              localStorage.setItem("gd-pro-dismissed", on ? "no" : "yes");
              flip();
            }}
          >
            {on ? "Restore notice" : <IconX />}
          </Act>
        </div>
      );
    case 46:
      return (
        <>
          {on ? <b>Artwork unavailable</b> : <Cover i={2} />}
          <Act go={flip}>{on ? "Restore" : "Test missing artwork"}</Act>
        </>
      );
    case 47:
      return (
        <>
          <details>
            <summary>Preview destination</summary>Goodlam documentation ·
            goodlam-ds.vercel.app
          </details>
          <a href={url}>Open docs</a>
        </>
      );
    case 48:
      return (
        <>
          <b>Rename the local draft?</b>
          <span>Aurora final → Aurora</span>
          {decision("Approve")}
        </>
      );
    case 49:
      return (
        <>
          <div className="pr-compare">
            <Cover i={1} />
            <div style={{ clipPath: `inset(0 ${100 - n}% 0 0)` }}>
              <Cover />
            </div>
          </div>
          <input
            type="range"
            value={n}
            onChange={(e) => set(Number(e.target.value))}
            aria-label="Aurora left, Forest right"
          />
        </>
      );
    case 50:
      return (
        <Act go={() => setTheme(theme === "dark" ? "light" : "dark")}>
          {theme === "dark" ? <IconSun /> : <IconMoon />}Use{" "}
          {theme === "dark" ? "light" : "dark"} theme
        </Act>
      );
    case 52:
      return (
        <>
          <progress aria-label="Reading progress" max="100" value={n} />
          <section
            className="pr-scroll"
            // biome-ignore lint/a11y/noNoninteractiveTabindex: Scrollable region requires keyboard access.
            tabIndex={0}
            aria-label="Release checklist"
            onScroll={(e) => {
              const el = e.currentTarget;
              set(
                Math.round(
                  (100 * el.scrollTop) / (el.scrollHeight - el.clientHeight),
                ),
              );
            }}
          >
            {items.slice(0, 6).map((x) => (
              <p key={x.name}>{x.rule}</p>
            ))}
          </section>
        </>
      );
    case 54:
      return (
        <details open>
          <summary>Studio Sessions</summary>
          {albums.map((x) => (
            <button
              type="button"
              className="pr-file"
              key={x}
              aria-pressed={msg === x}
              onClick={() => write(x)}
            >
              <IconFileMusic />
              {x}.wav
            </button>
          ))}
        </details>
      );
    default:
      return null;
  }
}
export function ProShowcase() {
  const [group, select] = useState("All");
  const [query, search] = useState("");
  const filtered = items.filter(
    (x) =>
      (group === "All" || x.group === group) &&
      `${x.name} ${x.group} ${x.id}`
        .toLowerCase()
        .includes(query.toLowerCase().replace(/\s/g, "")),
  );
  return (
    <div className="gd-showcase not-prose pr">
      <div className="pr-search">
        <IconSearch />
        <input
          placeholder="Find a component"
          aria-label="Find a component"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
        <span role="status">
          {filtered.length} / {items.length}
        </span>
      </div>
      <div className="pr-row pr-filters">
        {groups.map((g) => (
          <button
            type="button"
            className="pr-option"
            key={g}
            aria-pressed={group === g}
            onClick={() => select(g)}
          >
            {g}
          </button>
        ))}
      </div>
      {!filtered.length && (
        <Act
          go={() => {
            search("");
            select("All");
          }}
        >
          Clear filters
        </Act>
      )}
      {groups.slice(1).map((g) => {
        const list = filtered.filter((x) => x.group === g);
        if (!list.length) return null;
        return (
          <section key={g}>
            <h2>{g}</h2>
            <div className="pr-grid">
              {list.map((x) => (
                <article key={x.id} id={`p${x.id}`}>
                  <header>
                    <h3>{x.name}</h3>
                    <span>P.{x.id}</span>
                  </header>
                  <div className="pr-stage">
                    <Demo id={x.id} />
                  </div>
                  <p>{x.rule}</p>
                  <footer>
                    <a
                      href={`/pro/${x.name}.md`}
                      download
                      aria-label={`${x.name} usage rules`}
                    >
                      Rules ↗
                    </a>
                    <a
                      href={`/pro/${x.name}.styles.json`}
                      download
                      aria-label={`${x.name} style tokens`}
                    >
                      JSON ↓
                    </a>
                  </footer>
                </article>
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
