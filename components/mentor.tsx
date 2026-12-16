import { useState } from "react"
import { missions, type Mission } from "@/lib/course"

interface LocalModel {
  availability(): Promise<string>
  create(): Promise<{
    prompt: (text: string) => Promise<string>
    destroy: () => void
  }>
}

export function Mentor({ mission }: { mission: Mission }) {
  const [question, setQuestion] = useState("")
  const [reply, setReply] = useState("")
  const [busy, setBusy] = useState(false)

  async function ask() {
    if (busy || !question.trim()) return
    setBusy(true)
    const lessons = matchingLessons(question)
    const model = (window as Window & { LanguageModel?: LocalModel })
      .LanguageModel
    try {
      // Never initiate a model download or send a learner's question to a server.
      if ((await model?.availability()) === "available" && model) {
        const session = await model.create()
        try {
          const answer = await session.prompt(
            [
              "You are Dr. Hex, a funny alien Databricks mentor. Give a short plain-text hint about data engineering. If unrelated, redirect to the mission.",
              `Current mission: ${mission.teaches} What to do: ${mission.steps} ${mission.brief} ${mission.hint}`,
              `Reference: ${lessons.map((m) => m.hint).join(" ")}`,
              `Learner: ${question}`,
            ].join("\n"),
          )
          if (answer.trim()) {
            setReply(`Dr. Hex · On-device AI\n${answer}`)
            return
          }
        } finally {
          session.destroy()
        }
      }
    } catch {
      // The local runtime may be unavailable even on browsers exposing the API.
    } finally {
      setBusy(false)
    }
    const notes = lessons.length ? lessons : [mission]
    setReply(
      `BYTE · Offline field notes\n${notes.map((m) => `${m.name}: ${m.hint}`).join("\n\n")}`,
    )
  }

  return (
    <form
      className="stack"
      onSubmit={(event) => {
        event.preventDefault()
        void ask()
      }}
    >
      <h3>Ask Dr. Hex</h3>
      <p>
        Uses your browser’s on-device AI when available. Otherwise BYTE finds
        relevant notes in the Codex.
      </p>
      <input
        type="search"
        aria-label="Question for Dr. Hex"
        placeholder="How do watermarks work?"
        value={question}
        maxLength={500}
        disabled={busy}
        onChange={(e) => {
          setQuestion(e.target.value)
          setReply("")
        }}
      />
      <button
        className="secondary self-start"
        disabled={busy || !question.trim()}
      >
        {busy ? "Consulting the council…" : "Ask mentor"}
      </button>
      {reply && (
        <p role="status" className="well whitespace-pre-wrap">
          {reply}
        </p>
      )}
    </form>
  )
}

function matchingLessons(question: string) {
  const terms =
    question
      .toLowerCase()
      .match(/[a-z_]{3,}/g)
      ?.filter(
        (term) =>
          ![
            "what",
            "how",
            "does",
            "the",
            "and",
            "can",
            "you",
            "why",
            "are",
            "for",
          ].includes(term),
      ) ?? []
  return missions
    .map((m) => {
      const text =
        `${m.name} ${m.teaches} ${m.steps} ${m.brief} ${m.hint}`.toLowerCase()
      return {
        m,
        score: terms.filter((t) => text.includes(t.replace(/s$/, ""))).length,
      }
    })
    .filter((item) => item.score)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.m)
}
