import { useState } from "react"
import { ArrowRight, RotateCcw, Thermometer } from "lucide-react"
import type { Simulation } from "@/lib/course"

interface Props {
  sim: Simulation
  solve?: () => void
  upgraded?: boolean
}

export function Simulator({ sim, solve, upgraded }: Props) {
  const [feedback, setFeedback] = useState("")
  function verify(valid: boolean, retry: string) {
    setFeedback(valid ? "Simulation passed. Systems stable." : retry)
    if (valid) solve?.()
  }
  return (
    <div className="stack">
      {sim === "history" ? (
        <History verify={verify} />
      ) : sim in sequences ? (
        <Builder sim={sim} verify={verify} />
      ) : (
        <Reactor sim={sim} verify={verify} upgraded={upgraded} />
      )}
      <p role="status">{feedback}</p>
    </div>
  )
}

interface Controls extends Props {
  verify: (valid: boolean, retry: string) => void
}

function History({ verify }: Pick<Controls, "verify">) {
  const [selected, select] = useState(3)
  const [versions, update] = useState([
    { operation: "CREATE", rows: ["1 · Hex"] },
    { operation: "APPEND", rows: ["1 · Hex", "2 · Pip"] },
    { operation: "APPEND", rows: ["1 · Hex", "2 · Pip", "3 · BYTE"] },
    { operation: "OVERWRITE", rows: ["1 · Unknown"] },
  ])
  const snapshot = versions[selected]
  const latest = versions.at(-1)!
  return (
    <>
      <h3>Delta time machine · genes</h3>
      <div className="flex flex-wrap gap-2">
        {versions.map((v, i) => (
          <button
            className="secondary"
            key={i}
            aria-pressed={i === selected}
            onClick={() => select(i)}
          >
            v{i} · {v.operation}
          </button>
        ))}
      </div>
      <div className="well">
        <code>SELECT * FROM genes VERSION AS OF {selected}</code>
        {snapshot.rows.map((row) => (
          <div key={row}>{row}</div>
        ))}
      </div>
      <p>
        Production v{versions.length - 1} · {latest.rows.length} rows:{" "}
        {latest.rows.join(", ")}
      </p>
      <div className="actions">
        <button
          className="secondary"
          disabled={selected === versions.length - 1}
          onClick={() => {
            update([
              ...versions,
              { operation: `RESTORE v${selected}`, rows: snapshot.rows },
            ])
            select(versions.length)
          }}
        >
          Restore v{selected}
        </button>
        <button
          className="primary"
          onClick={() =>
            verify(
              latest.rows === versions[2].rows,
              "Production still differs from version 2. Select and restore the last healthy version.",
            )
          }
        >
          Validate production
        </button>
      </div>
    </>
  )
}

const sequences: Partial<Record<Simulation, string[]>> = {
  layers: ["Notebook", "Compute", "Delta table"],
  medallion: ["Source events", "Bronze", "Silver", "Gold", "Dashboard"],
  governance: ["USE CATALOG", "USE SCHEMA", "SELECT on table"],
  recovery: [
    "Check failure logs",
    "Locate existing checkpoint",
    "Restart compatible query",
    "Validate sink and offsets",
  ],
  final: [
    "50 alien universes",
    "Kafka",
    "Bronze Delta",
    "Spark processing",
    "Silver Delta",
    "Gold Delta",
    "Databricks SQL",
  ],
}

function Builder({ sim, verify }: Controls) {
  const order = sequences[sim]!
  const [nodes, setNodes] = useState<string[]>([])
  const [controls, setControls] = useState<string[]>([])
  const options = [
    "Unity Catalog grants",
    "Quality expectations",
    "Persistent checkpoints",
    "Adaptive query execution",
    "Always-on oversized cluster",
  ]
  const cost =
    40 + controls.length * 10 + (controls.includes(options[4]) ? 150 : 0)
  const valid = nodes.join() === order.join()
  const production = controls.length === 4 && cost <= 80
  return (
    <>
      <h3>Architecture builder</h3>
      <p>Select components in order. Select a placed component to remove it.</p>
      <div className="well flex min-h-20 flex-wrap items-center gap-2">
        {nodes.length
          ? nodes.map((node, i) => (
              <div key={node} className="flex items-center gap-2">
                {i > 0 && <ArrowRight size={16} />}
                <button
                  className="secondary"
                  onClick={() => setNodes(nodes.filter((n) => n !== node))}
                >
                  {node}
                </button>
              </div>
            ))
          : "Pipeline starts here"}
      </div>
      <div className="actions">
        {[...order.slice(1).reverse(), order[0]].map((node) => (
          <button
            className="secondary"
            key={node}
            disabled={nodes.includes(node)}
            onClick={() => setNodes([...nodes, node])}
          >
            + {node}
          </button>
        ))}
      </div>
      {sim === "final" && (
        <>
          <h3>Production controls · {cost} / 80 credits</h3>
          <p>Cover governance, data quality, recovery and performance.</p>
          {options.map((v) => (
            <label key={v}>
              <input
                type="checkbox"
                checked={controls.includes(v)}
                onChange={(e) =>
                  setControls(
                    e.target.checked
                      ? [...controls, v]
                      : controls.filter((s) => s !== v),
                  )
                }
              />{" "}
              {v}
            </label>
          ))}
        </>
      )}
      <div className="actions">
        <button
          className="primary"
          onClick={() =>
            verify(
              valid && (sim !== "final" || production),
              !valid
                ? `Review step ${order.findIndex((node, i) => node !== nodes[i]) + 1}. Something is out of sequence.`
                : "Review the selected controls and budget.",
            )
          }
        >
          Test pipeline
        </button>
        <button
          className="secondary"
          onClick={() => {
            setNodes([])
            setControls([])
          }}
        >
          <RotateCcw size={16} /> Clear
        </button>
      </div>
    </>
  )
}

function Reactor({ sim, verify, upgraded }: Controls) {
  const skew = sim === "skew"
  const shuffle = sim === "shuffle"
  const size = sim === "partition" ? 1024 : 128
  const [workers, setWorkers] = useState(4)
  const [power, setPower] = useState(3)
  const [salt, setSalt] = useState(1)
  const [broadcast, setBroadcast] = useState(false)
  const partitions = 2 ** power
  const maxTask = skew
    ? 90 / Math.min(salt, partitions) + 10 / partitions
    : size / partitions
  const memory = maxTask + (broadcast ? 2 : 0)
  const driver = 1 + partitions / 128
  const executor = memory + 1
  const isHot = executor > 8 || driver > 4
  const cost = 6 + workers * 4 + Math.ceil(partitions / workers)
  const budget = size === 1024 ? 72 : 42
  const passed = !isHot && cost <= budget && (!shuffle || broadcast)
  return (
    <>
      <h3 className="flex items-center gap-2">
        <Thermometer size={20} />
        Memory reactor · {isHot ? "Overheating" : "Stable"}
      </h3>
      <p>
        Model: {skew ? 100 : size} GB input · one task per executor · 1 GB
        overhead · {cost} / {budget} credits
      </p>
      <div className="well stack">
        {[
          [`Driver`, driver, 4],
          ["Peak executor", executor, 8],
        ].map(([name, load, cap]) => (
          <div key={name}>
            <div className="mb-2 flex justify-between">
              <span>{name}</span>
              <span>
                {Number(load).toFixed(1)} / {cap} GB
              </span>
            </div>
            <div className="h-3 rounded bg-[#38344e]">
              <div
                className="h-full rounded transition-all"
                style={{
                  width: `${Math.min(100, (+load / +cap) * 100)}%`,
                  background: load > cap ? "#ff687e" : "var(--lime)",
                }}
              />
            </div>
          </div>
        ))}
        <code>
          Spark UI · {partitions} tasks · largest input {maxTask.toFixed(2)} GB
          · GC pressure {isHot ? "high" : "low"}
        </code>
      </div>
      <label>
        Executors · {workers}
        <input
          type="range"
          min={1}
          max={upgraded ? 32 : 12}
          value={workers}
          onChange={(e) => setWorkers(+e.target.value)}
        />
      </label>
      <label>
        Shuffle partitions · {partitions}
        <input
          type="range"
          min={1}
          max={10}
          value={power}
          onChange={(e) => setPower(+e.target.value)}
        />
      </label>
      {skew && (
        <label>
          Hot key salt buckets · {salt}
          <input
            type="range"
            min={1}
            max={32}
            value={salt}
            onChange={(e) => setSalt(+e.target.value)}
          />
        </label>
      )}
      {shuffle && (
        <label>
          <input
            type="checkbox"
            checked={broadcast}
            onChange={(e) => setBroadcast(e.target.checked)}
          />{" "}
          Broadcast the 2 GB lookup ·{" "}
          {broadcast ? "no event shuffle" : "128 GB shuffled"}
        </label>
      )}
      <button
        className="primary self-start"
        onClick={() =>
          verify(
            passed,
            driver > 4
              ? "Too many tasks. Reduce partitions."
              : isHot
                ? skew
                  ? "Split the hot key and provide enough partitions."
                  : "Tasks are too large. Increase partitions."
                : cost > budget
                  ? "Adjust the executor count or reduce partitions to lower cost."
                  : "Avoid shuffling events by broadcasting the lookup.",
          )
        }
      >
        Run simulation
      </button>
    </>
  )
}
