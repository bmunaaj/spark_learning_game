import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import {
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Play,
  RotateCcw,
  Table2,
} from "lucide-react"
import { missions, type Task } from "@/lib/course"
import {
  catalog,
  checkBlanks,
  fillBlanks,
  type DataTable,
  type Output,
} from "@/lib/notebook"
import type { Player } from "@/lib/player"
import { Simulator } from "./simulators"

interface WorkspaceProps {
  index: number
  player: Player
  finish: () => void
  next: (index: number) => void
  close: () => void
}

export default function Workspace({
  index,
  player,
  finish,
  next,
  close,
}: WorkspaceProps) {
  const mission = missions[index]
  const { task } = mission
  const [hint, setHint] = useState(player.enabled.includes("BYTE plus"))
  const [result, setResult] = useState<"replay" | "new" | null>(null)
  const [choice, setChoice] = useState<number>()
  const win = useRef<HTMLDivElement>(null)

  function solve() {
    if (result) return
    setResult(player.completed === index ? "new" : "replay")
    finish()
    requestAnimationFrame(() =>
      win.current?.scrollIntoView({ block: "nearest" }),
    )
  }

  return (
    <div className="modal-body stack">
      <div className="eyebrow">
        {index % 5 === 4 ? "Boss battle" : task.kind} · 500 XP · 100 credits
      </div>
      <h2>{mission.name}</h2>
      <Lesson text={mission.teaches} />
      <div className="transmission">
        <Image src="/hex.svg" alt="" width={66} height={66} unoptimized />
        <div>
          <strong>Dr. Hex</strong>
          <p>{mission.brief}</p>
        </div>
      </div>
      <button
        className="text-btn"
        aria-expanded={hint}
        onClick={() => setHint(!hint)}
      >
        <Lightbulb size={17} />
        {hint ? "Hide mentor hint" : "Ask BYTE for a hint"}
      </button>
      {hint && <p className="well">{mission.hint}</p>}
      <Steps text={mission.steps} />
      <fieldset className="stack min-w-0" disabled={!!result}>
        {task.kind === "Quiz" ? (
          task.options.map((answer, i) => (
            <button
              key={answer}
              className="secondary"
              aria-pressed={choice === i}
              onClick={() => {
                setChoice(i)
                if (i === task.correct) solve()
              }}
            >
              {answer}
            </button>
          ))
        ) : task.kind === "Simulator" ? (
          <Simulator sim={task.sim} solve={solve} />
        ) : (
          <Notebook task={task} solve={solve} />
        )}
      </fieldset>
      {choice !== undefined && !result && (
        <p role="status">That’s not it. {mission.hint}</p>
      )}
      {result && (
        <div className="success stack" ref={win} role="status">
          <h3 className="flex items-center gap-2">
            <CheckCircle2 />
            {index === 49 ? "Multiverse restored!" : "Mission complete!"}
          </h3>
          {result === "new" && (
            <strong>
              +500 XP · +100 Galactic Credits
              {index === 11 ? " · DataFrame Master badge" : ""}
              {index < 49 ? " · Portal unlocked" : ""}
            </strong>
          )}
          <p>{mission.hint}</p>
          <div className="actions">
            {index < 49 && (
              <button
                className="primary"
                onClick={(event) => {
                  event.currentTarget.closest(".modal")?.scrollTo(0, 0)
                  next(index + 1)
                }}
              >
                Next mission <ArrowRight size={18} />
              </button>
            )}
            <button className="secondary" onClick={close}>
              Back to map
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function RichText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g)
  return (
    <p>
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
          <code key={i}>{part.slice(1, -1)}</code>
        ) : (
          part
        ),
      )}
    </p>
  )
}

export function Lesson({ text }: { text: string }) {
  return (
    <div className="lesson">
      <div className="eyebrow">{"What you'll learn"}</div>
      <RichText text={text} />
    </div>
  )
}

export function Steps({ text }: { text: string }) {
  if (!text) return null
  return (
    <div className="todo">
      <div className="eyebrow">What to do</div>
      <RichText text={text} />
    </div>
  )
}

interface NotebookProps {
  task?: Exclude<Task, { kind: "Simulator" | "Quiz" }>
  solve?: () => void
}

export function Notebook({ task, solve }: NotebookProps) {
  const sql = !task || task.kind === "SQL"
  const starter = !task
    ? "SELECT * FROM portals;"
    : task.kind === "SQL"
      ? (task.starter ??
        (task.answer === "SELECT * FROM portals"
          ? "SELECT * FROM ___;"
          : `SELECT ___\nFROM ${task.table};`))
      : task.template
  const [source, setSource] = useState(starter)
  const [output, setOutput] = useState<Output>()
  const [busy, setBusy] = useState(false)
  const [reveal, setReveal] = useState(false)
  const worker = useRef<Worker | null>(null)
  const timer = useRef<number>(undefined)
  useEffect(
    () => () => {
      worker.current?.terminate()
      window.clearTimeout(timer.current)
    },
    [],
  )

  function run() {
    if (busy) return
    if (task && task.kind !== "SQL") {
      const pass = checkBlanks(task.template, task.answers, source)
      setOutput({
        pass,
        message: pass
          ? "Simulation passed. All blanks correct."
          : "Fill each ___ exactly. Check spelling and capitalization, and keep the original template.",
      })
      if (pass) solve?.()
      return
    }
    setBusy(true)
    setOutput(undefined)
    function complete(response: Output) {
      window.clearTimeout(timer.current)
      worker.current?.terminate()
      setBusy(false)
      setOutput(response)
      if (response.pass) solve?.()
    }
    worker.current = new Worker(
      new URL("../lib/query.worker.ts", import.meta.url),
    )
    worker.current.onmessage = ({ data }) => complete(data)
    worker.current.onerror = () =>
      complete({
        pass: false,
        message: "The local SQL engine couldn’t load. Retry the cell.",
      })
    timer.current = window.setTimeout(
      () =>
        complete({
          pass: false,
          message: "Query timed out. Try a smaller result.",
        }),
      10000,
    )
    worker.current.postMessage({
      source,
      answer: task?.answer,
      ordered: task?.ordered,
    })
  }

  return (
    <>
      {(!task || task.kind === "SQL") && (
        <details open={task?.table === "census" || task?.table === "portals"}>
          <summary>Data catalog · {task?.table ?? "all tables"}</summary>
          <Catalog names={task?.table.split(", ")} />
        </details>
      )}
      {!sql && (
        <p>
          Replace each <code>___</code> with the missing code. Keep the rest of
          the cell unchanged.
        </p>
      )}
      <div className="cell">
        <div className="cell-header">
          <span>
            01 &nbsp; / &nbsp;{" "}
            {sql ? "SQL · local SQLite" : `${task.kind} · fill-in simulator`}
          </span>
          <button
            className="icon"
            aria-label="Reset cell"
            disabled={busy}
            onClick={() => {
              setSource(starter)
              setOutput(undefined)
            }}
          >
            <RotateCcw />
          </button>
        </div>
        <textarea
          aria-label="Notebook cell"
          spellCheck={false}
          readOnly={busy}
          value={source}
          rows={Math.max(4, source.split("\n").length + 1)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") run()
          }}
          onChange={(e) => {
            setSource(e.target.value)
            setOutput(undefined)
          }}
        />
      </div>
      <div className="actions">
        <button className="primary" disabled={busy} onClick={run}>
          <Play size={14} fill="currentColor" />
          {busy ? "Running…" : sql ? "Run cell" : "Check cell"}
        </button>
        {task && (
          <button className="secondary" onClick={() => setReveal(!reveal)}>
            {reveal ? "Hide solution" : "View solution"}
          </button>
        )}
      </div>
      {reveal && task && (
        <pre>
          {task.kind === "SQL"
            ? task.answer
            : fillBlanks(task.template, task.answers)}
        </pre>
      )}
      {output && (
        <div className="stack" role="status">
          <p className={output.pass ? "good" : "error"}>{output.message}</p>
          {output.data && <Table data={output.data} />}
        </div>
      )}
    </>
  )
}

export function Catalog({
  names = Object.keys(catalog),
}: {
  names?: string[]
}) {
  return (
    <div className="stack mt-3">
      {names.map((name) => (
        <div key={name}>
          <h4 className="flex items-center gap-2 py-2">
            <Table2 size={16} />
            {name}
          </h4>
          <Table data={catalog[name]} />
        </div>
      ))}
    </div>
  )
}

function Table({ data }: { data: DataTable }) {
  return (
    <div className="overflow-auto max-h-52">
      <table>
        <thead>
          <tr>
            {data.columns.map((c, i) => (
              <th key={i}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.values.slice(0, 100).map((row, i) => (
            <tr key={i}>
              {row.map((v, j) => (
                <td key={j}>{v ?? "NULL"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
