import { useState } from "react"
import {
  Award,
  BookOpen,
  ChevronRight,
  Clock3,
  Cpu,
  Database,
  Network,
  Terminal,
} from "lucide-react"
import { dimensions, missions, numberLabel } from "@/lib/course"
import { sqlChapters, sqlLessonCount, sqlLessons } from "@/lib/sql-course"
import { credits, goods, type Player } from "@/lib/player"
import { Catalog, Lesson, Notebook, Steps } from "./workspace"
import { Simulator } from "./simulators"
import { Mentor } from "./mentor"

interface ExtrasProps {
  panel: "Settings" | "Laboratory" | "Codex" | "Shop"
  player: Player
  save: (player: Player) => void
  launch: (index: number) => void
  reset: () => void
  openGuide: () => void
}

export default function Extras({
  panel,
  player,
  save,
  launch,
  reset,
  openGuide,
}: ExtrasProps) {
  const [confirm, setConfirm] = useState(false)
  return (
    <div className="modal-body stack">
      {panel === "Laboratory" && <Laboratory player={player} launch={launch} />}
      {panel === "Codex" && <Codex player={player} openGuide={openGuide} />}
      {panel === "Shop" && (
        <>
          <h2>Galactic supply shop</h2>
          <h3 className="flex items-center gap-2">
            <span className="coin" /> {credits(player)} credits
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {goods.map((item) => {
              const owned = player.owned.includes(item.name)
              const active = player.enabled.includes(item.name)
              return (
                <div key={item.name} className="well stack">
                  <h3>{item.name}</h3>
                  <p className="flex-1">{item.description}</p>
                  <button
                    className="secondary"
                    disabled={!owned && credits(player) < item.price}
                    onClick={() =>
                      save({
                        ...player,
                        owned: owned
                          ? player.owned
                          : [...player.owned, item.name],
                        enabled: active
                          ? player.enabled.filter((v) => v !== item.name)
                          : [...player.enabled, item.name],
                      })
                    }
                  >
                    {owned
                      ? active
                        ? "Unequip"
                        : "Equip"
                      : `Buy · ${item.price} credits`}
                  </button>
                </div>
              )
            })}
          </div>
        </>
      )}
      {panel === "Settings" && (
        <>
          <label>
            <input
              type="checkbox"
              checked={player.sound}
              onChange={() => save({ ...player, sound: !player.sound })}
            />{" "}
            Sound effects
          </label>
          <label>
            <input
              type="checkbox"
              checked={player.reduced}
              onChange={() => save({ ...player, reduced: !player.reduced })}
            />{" "}
            Reduce motion
          </label>
          <p>
            Progress and purchases are saved in this browser. {player.completed}{" "}
            of 50 missions complete. Query Moon: {player.sqlCompleted} of{" "}
            {sqlLessonCount} lessons complete.
          </p>
          {confirm ? (
            <div className="well stack">
              <strong>
                Clear campaign progress, Query Moon progress, and purchases?
              </strong>
              <div className="actions">
                <button className="secondary" onClick={() => setConfirm(false)}>
                  Cancel
                </button>
                <button className="secondary" onClick={reset}>
                  Yes, start over
                </button>
              </div>
            </div>
          ) : (
            <button className="secondary" onClick={() => setConfirm(true)}>
              Reset progress
            </button>
          )}
        </>
      )}
    </div>
  )
}

const tabs = [
  { name: "Terminal", icon: Terminal },
  { name: "Notebook", icon: BookOpen },
  { name: "Reactor", icon: Cpu },
  { name: "Time machine", icon: Clock3 },
  { name: "Builder", icon: Network },
  { name: "Catalog", icon: Database },
]

function Laboratory({
  player,
  launch,
}: Pick<ExtrasProps, "player" | "launch">) {
  const [tab, switchTo] = useState("Terminal")
  const index = Math.min(player.completed, 49)
  return (
    <>
      <div className="actions">
        {tabs.map(({ name, icon: Icon }) => (
          <button
            className="secondary"
            key={name}
            aria-pressed={tab === name}
            onClick={() => switchTo(name)}
          >
            <Icon size={16} />
            {name}
          </button>
        ))}
      </div>
      {tab === "Terminal" && (
        <>
          <div className="well stack">
            <div className="eyebrow">
              {index === player.completed
                ? "Current mission"
                : "Campaign complete"}
            </div>
            <h2>
              {numberLabel(index + 1)} · {missions[index].name}
            </h2>
            <Lesson text={missions[index].teaches} />
            <Steps text={missions[index].steps} />
            <p>{missions[index].brief}</p>
            <button
              className="primary self-start"
              onClick={() => launch(index)}
            >
              {player.completed === 50 ? "Replay finale" : "Start mission"}{" "}
              <ChevronRight size={17} />
            </button>
          </div>
          <Mentor mission={missions[index]} />
        </>
      )}
      {tab === "Notebook" && <Notebook />}
      {tab === "Catalog" && <Catalog />}
      {tab === "Time machine" && <Simulator sim="history" />}
      {tab === "Reactor" && (
        <Simulator
          sim="compute"
          upgraded={player.enabled.includes("Lab overdrive")}
        />
      )}
      {tab === "Builder" && <Simulator sim="medallion" />}
    </>
  )
}

function Codex({
  player,
  openGuide,
}: Pick<ExtrasProps, "player" | "openGuide">) {
  return (
    <>
      <h2>Field guide</h2>
      <p>
        Dr. Hex corrupted the lakehouse connecting 50 universes. As the
        Interdimensional Data Authority’s newest recruit, repair five pipelines
        in each of ten dimensions before Director Null takes control.
      </p>
      <button className="secondary self-start" onClick={openGuide}>
        Read the intro guide
      </button>
      {player.completed >= 12 && (
        <h3 className="good flex items-center gap-2">
          <Award /> DataFrame Master
        </h3>
      )}
      {dimensions.map((d, i) => (
        <details key={d.name}>
          <summary>
            {numberLabel(i + 1)} · {d.topic}
          </summary>
          {missions.slice(5 * i, 5 * i + 5).map((m) => (
            <div key={m.name} className="mt-4">
              <strong>{m.name}</strong>
              <Lesson text={m.teaches} />
              <Steps text={m.steps} />
              <p>{m.hint}</p>
            </div>
          ))}
        </details>
      ))}
      <details>
        <summary>Query Moon · SQL refresher</summary>
        {sqlChapters.map((chapter, i) => (
          <div key={chapter.name} className="mt-4">
            <strong>
              CH{i + 1}: {chapter.name}
            </strong>
            {sqlLessons
              .filter((lesson) => lesson.chapter === i)
              .map((lesson) => (
                <div key={lesson.name} className="mt-4">
                  <strong>{lesson.name}</strong>
                  <Lesson text={lesson.teaches} />
                  <Steps text={lesson.steps} />
                  <p>{lesson.hint}</p>
                </div>
              ))}
          </div>
        ))}
      </details>
    </>
  )
}
