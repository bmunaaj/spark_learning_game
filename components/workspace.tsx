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
import { sqlLessonCount, sqlLessons, type SqlTask } from "@/lib/sql-course"
import type { Player } from "@/lib/player"
import { Simulator } from "./simulators"

interface WorkspaceProps {
  index: number
  track?: "campaign" | "sql"
  player: Player
  finish: () => void
  next: (index: number) => void
  close: () => void
}

export default function Workspace({
  index,
  track = "campaign",
  player,
  finish,
  next,
  close,
}: WorkspaceProps) {
  const sqlTrack = track === "sql"
  const mission = sqlTrack ? sqlLessons[index] : missions[index]
  const { task } = mission
  const [hint, setHint] = useState(player.enabled.includes("BYTE plus"))
  const [result, setResult] = useState<"replay" | "new" | null>(null)
  const [choice, setChoice] = useState<number>()
  const win = useRef<HTMLDivElement>(null)
  const completed = sqlTrack ? player.sqlCompleted : player.completed
  const last = sqlTrack ? sqlLessonCount - 1 : 49

  function solve() {
    if (result) return
    setResult(completed === index ? "new" : "replay")
    finish()
    requestAnimationFrame(() =>
      win.current?.scrollIntoView({ block: "nearest" }),
    )
  }

  return (
    <div className="modal-body stack">
      <div className="eyebrow">
        {sqlTrack
          ? `${task.kind} · 100 XP · 20 credits`
          : `${index % 5 === 4 ? "Boss battle" : task.kind} · 500 XP · 100 credits`}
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
            {sqlTrack
              ? index === last
                ? "Query Moon restored!"
                : "Lesson complete!"
              : index === 49
                ? "Multiverse restored!"
                : "Mission complete!"}
          </h3>
          {result === "new" && (
            <strong>
              {sqlTrack
                ? "+100 XP · +20 Galactic Credits"
                : "+500 XP · +100 Galactic Credits"}
              {!sqlTrack && index === 11 ? " · DataFrame Master badge" : ""}
              {index < last
                ? sqlTrack
                  ? " · Next lesson unlocked"
                  : " · Portal unlocked"
                : ""}
            </strong>
          )}
          <p>{mission.hint}</p>
          <div className="actions">
            {index < last && (
              <button
                className="primary"
                onClick={(event) => {
                  event.currentTarget.closest(".modal")?.scrollTo(0, 0)
                  next(index + 1)
                }}
              >
                {sqlTrack ? "Next lesson" : "Next mission"}{" "}
                <ArrowRight size={18} />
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

type NotebookTask =
  | Exclude<Task, { kind: "Simulator" | "Quiz" }>
  | Extract<SqlTask, { kind: "SQL" }>

interface NotebookProps {
  task?: NotebookTask
  solve?: () => void
}

function isSqlLesson(
  task: NotebookTask,
): task is Extract<SqlTask, { kind: "SQL" }> {
  return "mode" in task
}

export function Notebook({ task, solve }: NotebookProps) {
  const sql = !task || task.kind === "SQL"
  const starter = !task
    ? "SELECT * FROM portals;"
    : task.kind === "SQL" && isSqlLesson(task)
      ? (task.starter ?? task.answer)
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
    if (task && task.kind === "SQL" && isSqlLesson(task)) {
      worker.current.postMessage({
        course: "sql",
        source,
        setup: task.setup,
        mode: task.mode,
        answer: task.answer,
        check: task.check,
        ordered: task.ordered,
        statements: task.statements,
        probes: task.probes,
        valid: task.valid,
        expect: task.expect,
      })
      return
    }
    worker.current.postMessage({
      source,
      answer: task?.answer,
      ordered: task?.ordered,
    })
  }

  const preview =
    task && task.kind === "SQL" && isSqlLesson(task) ? task.preview : undefined
  const catalogLabel =
    task && task.kind === "SQL" && isSqlLesson(task)
      ? preview?.map((item) => item.name).join(", ") || "empty database"
      : task && task.kind === "SQL"
        ? task.table
        : "all tables"

  return (
    <>
      {(!task || task.kind === "SQL") && (
        <details
          open={
            task?.kind === "SQL" &&
            !isSqlLesson(task) &&
            (task.table === "census" || task.table === "portals")
          }
        >
          <summary>Data catalog · {catalogLabel}</summary>
          {preview ? (
            preview.length ? (
              <Catalog
                names={preview.map((item) => item.name)}
                tables={Object.fromEntries(
                  preview.map((item) => [item.name, item.table]),
                )}
              />
            ) : (
              <p className="mt-3">This lesson starts with an empty database.</p>
            )
          ) : (
            <Catalog
              names={
                task && task.kind === "SQL" && !isSqlLesson(task)
                  ? task.table.split(", ")
                  : undefined
              }
            />
          )}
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
  tables = catalog,
}: {
  names?: string[]
  tables?: Record<string, DataTable>
}) {
  return (
    <div className="stack mt-3">
      {names.map((name) =>
        tables[name] ? (
          <div key={name}>
            <h4 className="flex items-center gap-2 py-2">
              <Table2 size={16} />
              {name}
            </h4>
            <Table data={tables[name]} />
          </div>
        ) : null,
      )}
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
