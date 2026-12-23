import { memo, useRef, useState } from "react"
import {
  Check,
  ChevronDown,
  Crosshair,
  LockKeyhole,
  Minus,
  Plus,
} from "lucide-react"
import { dimensions, numberLabel } from "@/lib/course"
import { sqlLessonCount, sqlMoon } from "@/lib/sql-course"
import { Moon, Vortex, World } from "./worlds"

interface MapProps {
  selected: number
  completed: number
  sqlCompleted: number
  moonSelected: boolean
  onSelect: (index: number) => void
  onSelectMoon: () => void
}

const positions = [
  [16, 31],
  [40, 23],
  [62, 30],
  [85, 18],
  [81, 53],
  [53, 54],
  [26, 57],
  [13, 79],
  [41, 82],
  [74, 81],
]
const moonPosition = [88, 37]

export const StarMap = memo(function StarMap({
  selected,
  completed,
  sqlCompleted,
  moonSelected,
  onSelect,
  onSelectMoon,
}: MapProps) {
  const [zoom, setZoom] = useState(1)
  const scroller = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; y: number } | null>(null)
  const moved = useRef(false)
  function resize(next: number) {
    setZoom(next)
    requestAnimationFrame(() => {
      const el = scroller.current
      if (!el) return
      const [x, y] = moonSelected ? moonPosition : positions[selected]
      el.scrollTo(
        (el.scrollWidth * x) / 100 - el.clientWidth / 2,
        (el.scrollHeight * y) / 100 - el.clientHeight / 2,
      )
    })
  }
  return (
    <section className="map" aria-label="Campaign">
      <div className="map-heading">
        <h1>Multiverse Map</h1>
        <div className="progress-line" data-guide="progress">
          <span className="track">
            <span style={{ width: `${completed * 2}%` }} />
          </span>
          <span>
            <b>{completed}</b> / 50 missions complete
          </span>
        </div>
      </div>
      <div
        className="scroller"
        ref={scroller}
        data-zoom={zoom > 1}
        onPointerDown={(e) => {
          moved.current = false
          if (zoom > 1 && e.pointerType === "mouse")
            drag.current = {
              x: e.clientX + e.currentTarget.scrollLeft,
              y: e.clientY + e.currentTarget.scrollTop,
            }
        }}
        onPointerMove={(e) => {
          if (!drag.current || !e.buttons) return
          moved.current = true
          e.currentTarget.scrollTo(
            drag.current.x - e.clientX,
            drag.current.y - e.clientY,
          )
        }}
        onPointerUp={() => {
          drag.current = null
        }}
        onClickCapture={(e) => {
          if (e.detail && moved.current) e.stopPropagation()
        }}
      >
        <div
          className="chart"
          style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}
        >
          <SpaceDetails />
          <svg
            className="routes"
            viewBox="0 0 1000 800"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              vectorEffect="non-scaling-stroke"
              d="M160 248 C250 279 289 179 400 184 S539 233 620 240 S750 104 850 144 C970 194 956 383 810 424 C680 455 657 395 530 432 C403 469 359 406 260 456 C143 506 79 523 130 632 C183 735 307 666 410 656 S619 570 740 648"
            />
          </svg>
          {dimensions.map((d, i) => {
            const isLocked = completed < i * 5
            const isActive = !moonSelected && selected === i
            return (
              <button
                key={d.name}
                className="planet"
                data-index={i}
                style={{
                  left: `${positions[i][0]}%`,
                  top: `${positions[i][1]}%`,
                }}
                aria-label={`${d.name}${isLocked ? ", locked" : ""}`}
                aria-pressed={isActive}
                data-guide={i === 0 ? "planet" : undefined}
                onClick={() => onSelect(i)}
              >
                {isActive && (
                  <>
                    <span className="vortex-spin">
                      <Vortex />
                    </span>
                    <span className="pointer-bob">
                      <ChevronDown className="pointer" strokeWidth={4} />
                    </span>
                  </>
                )}
                <World index={i} />
                {isLocked ? (
                  <span className="padlock">
                    <LockKeyhole />
                  </span>
                ) : (
                  completed >= (i + 1) * 5 && (
                    <span className="padlock done">
                      <Check />
                    </span>
                  )
                )}
                <span className="planet-label">
                  <span>{numberLabel(i + 1)}</span>
                  {d.short ?? d.name}
                </span>
              </button>
            )
          })}
          <button
            className="planet moon"
            style={{
              left: `${moonPosition[0]}%`,
              top: `${moonPosition[1]}%`,
            }}
            aria-label={`${sqlMoon.name}, SQL refresher`}
            aria-pressed={moonSelected}
            onClick={onSelectMoon}
          >
            {moonSelected && (
              <>
                <span className="vortex-spin">
                  <Vortex />
                </span>
                <span className="pointer-bob">
                  <ChevronDown className="pointer" strokeWidth={4} />
                </span>
              </>
            )}
            <Moon />
            {sqlCompleted >= sqlLessonCount && (
              <span className="padlock done">
                <Check />
              </span>
            )}
            <span className="planet-label">
              <span>SQL</span>
              {sqlMoon.short}
            </span>
          </button>
        </div>
      </div>
      <div className="map-tools">
        <button
          aria-label="Zoom out"
          disabled={zoom === 1}
          onClick={() => resize(zoom - 0.25)}
        >
          <Minus />
        </button>
        <button
          aria-label="Zoom in"
          disabled={zoom === 2}
          onClick={() => resize(zoom + 0.25)}
        >
          <Plus />
        </button>
        <button
          aria-label="Reset map"
          onClick={() => {
            resize(1)
            onSelect(Math.min(9, Math.floor(completed / 5)))
          }}
        >
          <Crosshair />
        </button>
      </div>
    </section>
  )
})

function SpaceDetails() {
  return (
    <div className="details" aria-hidden="true">
      {[
        [6, 18],
        [48, 7],
        [53, 32],
        [72, 12],
        [89, 33],
        [94, 64],
        [39, 53],
        [66, 62],
        [57, 89],
        [29, 73],
        [4, 55],
        [31, 6],
        [7, 91],
        [79, 75],
        [59, 15],
        [22, 48],
        [28, 28],
        [46, 72],
        [88, 87],
        [69, 42],
        [12, 64],
        [94, 11],
      ].map(([x, y]) => (
        <i
          key={`${x}-${y}`}
          style={{
            left: `${x}%`,
            top: `${y}%`,
          }}
        />
      ))}
      {[
        [4, 40, 43],
        [69, 6, 30],
        [93, 76, 66],
        [33, 88, 27],
        [34, 35, 29],
        [62, 67, 42],
        [5, 66, 24],
      ].map(([x, y, s], i) => (
        <svg
          key={x}
          className="rock"
          style={{
            left: `${x}%`,
            top: `${y}%`,
            width: `${s / 10}%`,
            transform: `rotate(${i * 63}deg)`,
          }}
          viewBox="0 0 66 56"
          fill="#635088"
          stroke="#110f2a"
          strokeWidth="2"
        >
          <path d="M4 25L9 10 23 4 40 11 44 24 34 38 18 43 7 36Z" />
          <path
            fill="#362a5e"
            stroke="none"
            d="M5 26L14 32 27 30 37 20 38 12 43 23 33 37 18 42 8 35Z"
          />
          <path fill="#9880bc" stroke="none" d="M7 22L10 11 23 5 31 8 16 13Z" />
          <path
            fill="#423565"
            strokeWidth="1"
            d="M14 20L21 16 24 21 17 25ZM26 11L30 13 27 16ZM50 32L59 29 63 38 56 44 49 40ZM34 49L40 45 44 51 38 54Z"
          />
        </svg>
      ))}
      <span className="saucer">
        <svg
          viewBox="0 0 110 78"
          stroke="#150f34"
          strokeWidth="3"
          strokeLinejoin="round"
        >
          <path d="M20 45L32 61 74 61 90 46Z" fill="#575488" />
          <ellipse cx="53" cy="45" rx="50" ry="13" fill="#9383d6" />
          <path d="M21 40C21-7 84-7 84 40Q52 54 21 40Z" fill="#56b9de" />
          <path d="M35 44Q26 21 54 20T71 44Z" fill="#79f766" />
          <path
            d="M45 27Q48 37 41 35M59 27Q57 37 64 35M52 19L57 11"
            fill="none"
          />
          <circle cx="58" cy="10" r="3" fill="#93fc4f" />
          <path
            d="M30 29Q31 19 41 16"
            stroke="#d8fffa"
            strokeWidth="5"
            strokeLinecap="round"
          />
          {[16, 37, 68, 90].map((x) => (
            <circle
              key={x}
              cx={x}
              cy={x < 20 || x > 80 ? 46 : 51}
              r="3.6"
              fill="#ffdc67"
              strokeWidth="2"
            />
          ))}
          <path
            d="M42 64L39 74M52 64L50 72M62 64L61 74"
            stroke="#5ae8fc"
            strokeWidth="4"
          />
        </svg>
      </span>
    </div>
  )
}
