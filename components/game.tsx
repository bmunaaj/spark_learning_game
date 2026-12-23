"use client"

import Image from "next/image"
import dynamic from "next/dynamic"
import { useEffect, useRef, useState } from "react"
import * as Dialog from "@radix-ui/react-dialog"
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  FlaskConical,
  Ghost,
  LockKeyhole,
  Orbit,
  Play,
  Settings,
  ShoppingBag,
  Skull,
  Volume2,
  VolumeX,
  X,
  Zap,
} from "lucide-react"
import { dimensions, missions, numberLabel } from "@/lib/course"
import {
  chapterLessons,
  sqlChapters,
  sqlLessonCount,
  sqlLessons,
  sqlMoon,
} from "@/lib/sql-course"
import { chime, credits, initial, usePlayer, xp } from "@/lib/player"
import { StarMap } from "./map"
import { Guide } from "./guide"

const loading = () => <p className="p-6">Opening portal…</p>
const Workspace = dynamic(() => import("./workspace"), { loading })
const Extras = dynamic(() => import("./extras"), { loading })
const navigation = [
  { label: "Multiverse", icon: Orbit },
  { label: "Laboratory", icon: FlaskConical },
  { label: "Codex", icon: BookOpen },
  { label: "Shop", icon: ShoppingBag },
] as const
type Panel = "Mission" | "Settings" | "Laboratory" | "Codex" | "Shop"
type Track = "campaign" | "sql"

export function Game() {
  const { player, save, offline, ready } = usePlayer()
  const { completed, sqlCompleted, sound, enabled } = player
  const [panel, setPanel] = useState<Panel | null>(null)
  const [tour, setTour] = useState(false)
  const [selection, select] = useState<number | null>(null)
  const [moonSelected, setMoonSelected] = useState(false)
  const [sqlLesson, setSqlLesson] = useState(0)
  const [playing, play] = useState(0)
  const [playingTrack, setPlayingTrack] = useState<Track>("campaign")
  const summary = useRef<HTMLElement>(null)
  const greeted = useRef(false)
  const selected = selection ?? Math.min(49, completed)
  const world = Math.floor(selected / 5)
  const locked = completed < world * 5
  const current = dimensions[world]
  const inWorld = Math.min(5, Math.max(0, completed - world * 5))
  const sqlChapter = sqlLessons[sqlLesson]?.chapter ?? 0
  const sqlChapterLessons = chapterLessons(sqlChapter)

  function open(name: Panel | "Guide" | null) {
    if (name === "Guide") {
      setPanel(null)
      setTour(true)
      if (sound) chime()
      return
    }
    if (sound && name) chime()
    setPanel(name)
  }

  function finishGuide() {
    if (!player.seenGuide) save({ ...player, seenGuide: true })
    setTour(false)
  }

  useEffect(() => {
    if (!ready || greeted.current) return
    greeted.current = true
    // The saved profile is only available after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time welcome after hydration
    if (player.completed === 0 && !player.seenGuide) setTour(true)
  }, [ready, player.completed, player.seenGuide])

  function scrollBriefing() {
    if (window.innerWidth < 900)
      summary.current?.scrollIntoView({
        behavior: player.reduced ? "instant" : "smooth",
      })
  }

  function chooseWorld(index: number) {
    if (sound) chime([380 + index * 32])
    setMoonSelected(false)
    select(index * 5 + Math.max(0, Math.min(4, completed - index * 5)))
    scrollBriefing()
  }

  function chooseMoon() {
    if (sound) chime([520, 640])
    setMoonSelected(true)
    setSqlLesson(Math.min(sqlCompleted, sqlLessonCount - 1))
    scrollBriefing()
  }

  function launch(index: number) {
    if (index > completed || index >= missions.length) return
    play(index)
    setPlayingTrack("campaign")
    select(index)
    setMoonSelected(false)
    open("Mission")
  }

  function launchSql(index: number) {
    if (index > sqlCompleted || index >= sqlLessons.length) return
    play(index)
    setPlayingTrack("sql")
    setSqlLesson(index)
    setMoonSelected(true)
    open("Mission")
  }

  function finish() {
    if (sound) chime([440, 554, 659, 880])
    if (playingTrack === "sql") {
      if (playing === sqlCompleted) {
        save({ ...player, sqlCompleted: sqlCompleted + 1 })
      }
      return
    }
    if (playing === completed) {
      save({ ...player, completed: completed + 1 })
      select(null)
    }
  }

  const modifiers = [
    player.reduced && "reduced",
    enabled.includes("Plasma portal") && "plasma",
    enabled.includes("Nebula coat") && "nebula-coat",
    enabled.includes("Pip’s cruiser") && "cruiser",
  ]
    .filter(Boolean)
    .join(" ")
  return (
    <div className={`game ${modifiers}`}>
      <header className="topbar">
        <button
          className="logo"
          aria-label="Portal 404 home"
          onClick={() => {
            select(null)
            setMoonSelected(false)
            window.scrollTo(0, 0)
          }}
        >
          <Image src="/portal.svg" width={49} height={49} alt="" unoptimized />
          Portal <b>404</b>
        </button>
        <nav aria-label="Main">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              data-guide={label}
              aria-current={label === "Multiverse" ? "page" : undefined}
              onClick={() => {
                if (label === "Multiverse") {
                  select(null)
                  setMoonSelected(false)
                  return
                }
                open(label)
              }}
            >
              <Icon />
              {label}
            </button>
          ))}
        </nav>
        <div className="account">
          <div className="stat xp" data-guide="xp">
            <Zap size={21} fill="currentColor" />
            {xp(player).toLocaleString("en-US")} XP
          </div>
          <button
            className="stat"
            data-guide="credits"
            onClick={() => open("Shop")}
            aria-label={`${credits(player)} galactic credits, open shop`}
          >
            <span className="coin" /> {credits(player)}
          </button>
          <span className="divider" />
          <button
            className="icon"
            data-guide="sound"
            aria-label={sound ? "Mute sound" : "Enable sound"}
            onClick={() => {
              save({ ...player, sound: !sound })
              if (!sound) chime()
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            className="icon"
            data-guide="guide"
            aria-label="Intro guide"
            onClick={() => open("Guide")}
          >
            <CircleHelp />
          </button>
          <button
            className="icon"
            data-guide="settings"
            aria-label="Settings"
            onClick={() => open("Settings")}
          >
            <Settings />
          </button>
        </div>
      </header>
      <main>
        <StarMap
          completed={completed}
          sqlCompleted={sqlCompleted}
          selected={world}
          moonSelected={moonSelected}
          onSelect={chooseWorld}
          onSelectMoon={chooseMoon}
        />
        <aside className="briefing" ref={summary}>
          <div className="art">
            <Image
              src="/hex.svg"
              alt="Dr. Hex with a bubbling flask in the laboratory"
              fill
              priority
              unoptimized
            />
          </div>
          <div className="briefing-body">
            {moonSelected ? (
              <>
                <div data-guide="briefing">
                  <div className="eyebrow">
                    <span className="signal" />
                    Mini planet
                  </div>
                  <h2>{sqlMoon.name}</h2>
                  <p>{sqlMoon.intro}</p>
                </div>
                <div className="course-nav">
                  <label>
                    Chapter
                    <select
                      aria-label="SQL chapter"
                      value={sqlChapter}
                      onChange={(event) => {
                        const chapter = Number(event.target.value)
                        const lessons = chapterLessons(chapter)
                        const latest = [...lessons]
                          .reverse()
                          .find(({ index }) => index <= sqlCompleted)
                        setSqlLesson(latest?.index ?? lessons[0]?.index ?? 0)
                      }}
                    >
                      {sqlChapters.map((chapter, index) => {
                        const first = chapterLessons(index)[0]?.index ?? 0
                        return (
                          <option
                            key={chapter.name}
                            value={index}
                            disabled={first > sqlCompleted}
                          >
                            CH{index + 1}: {chapter.name}
                          </option>
                        )
                      })}
                    </select>
                  </label>
                  <label>
                    Lesson
                    <select
                      aria-label="SQL lesson"
                      value={sqlLesson}
                      onChange={(event) =>
                        setSqlLesson(Number(event.target.value))
                      }
                    >
                      {sqlChapterLessons.map(({ lesson, index }) => (
                        <option
                          key={lesson.name}
                          value={index}
                          disabled={index > sqlCompleted}
                        >
                          L{index - sqlChapterLessons[0].index + 1}:{" "}
                          {lesson.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="mission-count">
                  <h3>
                    Lessons{" "}
                    {enabled.includes("Pocket slime") && (
                      <Ghost size={19} color="var(--lime)" />
                    )}
                  </h3>
                  <span>
                    {sqlCompleted} / {sqlLessonCount}
                  </span>
                </div>
                <div className="mission-list" data-guide="missions">
                  {sqlChapterLessons.map(({ lesson, index }) => {
                    const Icon =
                      index < sqlCompleted
                        ? Check
                        : index > sqlCompleted
                          ? LockKeyhole
                          : Play
                    return (
                      <button
                        key={lesson.name}
                        aria-pressed={sqlLesson === index}
                        disabled={index > sqlCompleted}
                        onClick={() => setSqlLesson(index)}
                      >
                        <span className="status-icon">
                          <Icon
                            fill={Icon === Play ? "currentColor" : "none"}
                          />
                        </span>
                        <span>{lesson.name}</span>
                        {sqlLesson === index ? (
                          <ChevronRight size={18} />
                        ) : null}
                      </button>
                    )
                  })}
                </div>
                <button
                  className="primary"
                  data-guide="launch"
                  onClick={() => launchSql(sqlLesson)}
                >
                  {sqlLesson < sqlCompleted ? "Replay Lesson" : "Start Lesson"}
                  <ArrowRight size={21} strokeWidth={2.7} />
                </button>
              </>
            ) : (
              <>
                <div data-guide="briefing">
                  <div className="eyebrow">
                    <span className="signal" />
                    Dimension {numberLabel(world + 1)}
                  </div>
                  <h2>{current.name}</h2>
                  <p>{current.intro}</p>
                </div>
                <div className="mission-count">
                  <h3>
                    Missions{" "}
                    {enabled.includes("Pocket slime") && (
                      <Ghost size={19} color="var(--lime)" />
                    )}
                  </h3>
                  <span>{inWorld} / 5</span>
                </div>
                <div className="mission-list" data-guide="missions">
                  {missions
                    .slice(world * 5, world * 5 + 5)
                    .map((mission, i) => {
                      const index = world * 5 + i
                      const boss = i === 4
                      const Icon =
                        index < completed
                          ? Check
                          : index > completed
                            ? LockKeyhole
                            : Play
                      return (
                        <button
                          key={index}
                          aria-pressed={selected === index && !locked}
                          disabled={index > completed}
                          onClick={() => select(index)}
                        >
                          <span className="status-icon">
                            <Icon
                              fill={Icon === Play ? "currentColor" : "none"}
                            />
                          </span>
                          <span>{mission.name}</span>
                          {boss ? (
                            <span className="boss">
                              <Skull size={14} />
                              Boss
                            </span>
                          ) : selected === index && !locked ? (
                            <ChevronRight size={18} />
                          ) : null}
                        </button>
                      )
                    })}
                </div>
                {locked ? (
                  <button
                    className="primary"
                    data-guide="launch"
                    onClick={() => chooseWorld(Math.floor(completed / 5))}
                  >
                    <LockKeyhole size={17} /> Finish Dimension{" "}
                    {numberLabel(world)} first
                  </button>
                ) : (
                  <button
                    className="primary"
                    data-guide="launch"
                    onClick={() => launch(selected)}
                  >
                    {selected < completed ? "Replay Mission" : "Start Mission"}
                    <ArrowRight size={21} strokeWidth={2.7} />
                  </button>
                )}
              </>
            )}
          </div>
        </aside>
      </main>
      {offline && (
        <p className="fixed bottom-1 left-2 bg-black p-2">
          Storage unavailable. Progress is temporary.
        </p>
      )}
      {tour && <Guide onDone={finishGuide} />}
      <Dialog.Root
        open={!!panel}
        onOpenChange={(v) => {
          if (!v) setPanel(null)
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className={`backdrop ${modifiers}`}>
            {panel === "Mission" && (
              <div
                key={`${playingTrack}-${playing}`}
                className="warp"
                aria-hidden="true"
              />
            )}
          </Dialog.Overlay>
          <Dialog.Content
            aria-describedby={undefined}
            className={`modal ${modifiers} ${panel === "Settings" ? "small" : ""}`}
          >
            <div className="modal-head">
              <Dialog.Title>
                {panel === "Mission"
                  ? playingTrack === "sql"
                    ? `Lesson ${numberLabel(playing + 1)} · ${sqlMoon.name}`
                    : `Mission ${numberLabel(playing + 1)} · ${dimensions[Math.floor(playing / 5)].name}`
                  : panel}
              </Dialog.Title>
              <Dialog.Close className="icon" aria-label="Close">
                <X />
              </Dialog.Close>
            </div>
            {panel === "Mission" ? (
              <Workspace
                key={`${playingTrack}-${playing}`}
                index={playing}
                track={playingTrack}
                player={player}
                finish={finish}
                next={playingTrack === "sql" ? launchSql : launch}
                close={() => open(null)}
              />
            ) : (
              panel && (
                <Extras
                  panel={panel}
                  player={player}
                  save={save}
                  launch={launch}
                  openGuide={() => open("Guide")}
                  reset={() => {
                    save({ ...initial, seenGuide: true })
                    select(null)
                    setMoonSelected(false)
                    setSqlLesson(0)
                    open(null)
                  }}
                />
              )
            )}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  )
}
