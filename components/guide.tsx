import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { ArrowRight, ChevronLeft } from "lucide-react"

const steps = [
  {
    target: "planet",
    title: "Dimension",
    body: "Each planet is one dimension. This one is open. A lock on the others means the dimension before it is still unfinished.",
  },
  {
    target: "progress",
    title: "Progress",
    body: "This counts how many of the 50 missions you have cleared.",
  },
  {
    target: "briefing",
    title: "Briefing",
    body: "The planet you selected: its name, and what you are repairing there.",
  },
  {
    target: "missions",
    title: "Missions",
    body: "Play is ready to start. A lock is still ahead. The last row in every dimension is the boss.",
  },
  {
    target: "launch",
    title: "Start mission",
    body: "Opens the mission you selected. After you clear it, this button becomes Replay.",
  },
  {
    target: "xp",
    title: "XP",
    body: "A first clear pays 500 XP. Replays leave this number where it is.",
  },
  {
    target: "credits",
    title: "Credits",
    body: "A first clear also pays 100 credits. This button opens the Shop.",
  },
  {
    target: "Laboratory",
    title: "Laboratory",
    body: "A practice bench: notebook, reactor, time machine, builder, and catalog.",
  },
  {
    target: "Codex",
    title: "Codex",
    body: "Field notes for every dimension, and a way back to this tour.",
  },
  {
    target: "Shop",
    title: "Shop",
    body: "Spend credits on map cosmetics and a hint upgrade.",
  },
  { target: "sound", title: "Sound", body: "Turns the chimes on or off." },
  {
    target: "settings",
    title: "Settings",
    body: "Reduced motion lives here, along with a full reset of this browser’s progress.",
  },
  { target: "guide", title: "Intro guide", body: "Opens this tour again." },
]

interface Box {
  top: number
  left: number
  width: number
  height: number
  right: number
  bottom: number
}

interface Frame {
  spot: Box
  top: number
  left: number
  side: "below" | "above" | "left" | "right"
  arrowX: number
  arrowY: number
}

function measure(target: string): Box | null {
  const node = document.querySelector(`[data-guide="${target}"]`)
  if (!node) return null
  const rects = [node, ...node.querySelectorAll(".planet-label, .pointer")].map(
    (item) => item.getBoundingClientRect(),
  )
  const top = Math.min(...rects.map((rect) => rect.top)) - 8
  const left = Math.min(...rects.map((rect) => rect.left)) - 8
  const right = Math.max(...rects.map((rect) => rect.right)) + 8
  const bottom = Math.max(...rects.map((rect) => rect.bottom)) + 8
  return { top, left, width: right - left, height: bottom - top, right, bottom }
}

function place(spot: Box, width: number, height: number): Frame {
  const gap = 16
  const margin = 12
  const vw = window.innerWidth
  const vh = window.innerHeight
  const options = [
    {
      side: "below" as const,
      top: spot.bottom + gap,
      left: spot.left + spot.width / 2 - width / 2,
    },
    {
      side: "above" as const,
      top: spot.top - gap - height,
      left: spot.left + spot.width / 2 - width / 2,
    },
    {
      side: "right" as const,
      top: spot.top + spot.height / 2 - height / 2,
      left: spot.right + gap,
    },
    {
      side: "left" as const,
      top: spot.top + spot.height / 2 - height / 2,
      left: spot.left - gap - width,
    },
  ]
  const scored = options.map((option) => {
    const top = Math.min(Math.max(option.top, margin), vh - height - margin)
    const left = Math.min(Math.max(option.left, margin), vw - width - margin)
    const pushed = Math.abs(top - option.top) + Math.abs(left - option.left)
    const overlaps = !(
      left + width < spot.left ||
      left > spot.right ||
      top + height < spot.top ||
      top > spot.bottom
    )
    return { ...option, top, left, pushed, overlaps }
  })
  const chosen =
    scored.find((option) => !option.overlaps && option.pushed < 2) ??
    scored.find((option) => !option.overlaps) ??
    scored[0]
  return {
    spot,
    top: chosen.top,
    left: chosen.left,
    side: chosen.side,
    arrowX: Math.min(
      Math.max(spot.left + spot.width / 2 - chosen.left - 7, 18),
      width - 32,
    ),
    arrowY: Math.min(
      Math.max(spot.top + spot.height / 2 - chosen.top - 7, 18),
      height - 32,
    ),
  }
}

export function Guide({ onDone }: { onDone: () => void }) {
  const [step, setStep] = useState(0)
  const [frame, setFrame] = useState<Frame | null>(null)
  const cardRef = useRef<HTMLElement>(null)
  const current = steps[step]
  const last = step === steps.length - 1

  useLayoutEffect(() => {
    function update(shouldReveal: boolean) {
      const node = document.querySelector(
        `[data-guide="${steps[step].target}"]`,
      )
      if (shouldReveal && node) {
        const rect = node.getBoundingClientRect()
        const visible =
          rect.top >= 0 &&
          rect.left >= 0 &&
          rect.bottom <= window.innerHeight &&
          rect.right <= window.innerWidth
        if (!visible)
          node.scrollIntoView({ block: "nearest", inline: "nearest" })
      }
      const spot = measure(steps[step].target)
      const card = cardRef.current
      if (!spot || !card) return
      const next = place(spot, card.offsetWidth, card.offsetHeight)
      setFrame((prev) =>
        prev &&
        Math.abs(prev.top - next.top) < 1 &&
        Math.abs(prev.left - next.left) < 1 &&
        Math.abs(prev.spot.top - next.spot.top) < 1 &&
        Math.abs(prev.spot.left - next.spot.left) < 1 &&
        Math.abs(prev.spot.width - next.spot.width) < 1 &&
        Math.abs(prev.spot.height - next.spot.height) < 1
          ? prev
          : next,
      )
    }
    update(true)
    const observer = new ResizeObserver(() => update(true))
    observer.observe(document.documentElement)
    const follow = () => update(false)
    window.addEventListener("resize", follow)
    window.addEventListener("scroll", follow, true)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", follow)
      window.removeEventListener("scroll", follow, true)
    }
  }, [step])

  useEffect(() => {
    cardRef.current
      ?.querySelector<HTMLButtonElement>(".primary")
      ?.focus({ preventScroll: true })
  }, [step])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onDone()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [onDone])

  return (
    <>
      <div className="tour-block" />
      {frame && (
        <div
          className="spot"
          style={{
            top: frame.spot.top,
            left: frame.spot.left,
            width: frame.spot.width,
            height: frame.spot.height,
          }}
        />
      )}
      <section
        ref={cardRef}
        className="tour-card stack"
        role="dialog"
        aria-modal="true"
        aria-labelledby="tour-title"
        data-side={frame?.side}
        style={{
          top: frame?.top ?? 12,
          left: frame?.left ?? 12,
          visibility: frame ? "visible" : "hidden",
          ["--arrow" as string]: `${frame?.arrowX ?? 24}px`,
          ["--arrow-y" as string]: `${frame?.arrowY ?? 24}px`,
        }}
      >
        <div className="steps" aria-hidden="true">
          {steps.map((item, index) => (
            <span key={item.target} data-on={index <= step} />
          ))}
        </div>
        <div className="eyebrow">
          {step + 1} of {steps.length}
        </div>
        <h2 id="tour-title">{current.title}</h2>
        <p>{current.body}</p>
        <div className="actions">
          {step > 0 && (
            <button className="secondary" onClick={() => setStep(step - 1)}>
              <ChevronLeft size={17} />
              Back
            </button>
          )}
          {last ? (
            <button className="primary" onClick={onDone}>
              Enter the multiverse <ArrowRight size={18} />
            </button>
          ) : (
            <button className="primary" onClick={() => setStep(step + 1)}>
              Next <ArrowRight size={18} />
            </button>
          )}
          {!last && (
            <button className="text-btn" onClick={onDone}>
              Skip
            </button>
          )}
        </div>
      </section>
    </>
  )
}
