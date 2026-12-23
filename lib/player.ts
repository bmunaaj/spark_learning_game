import { useEffect, useState } from "react"
import { sqlLessonCount } from "./sql-course"

export const goods = [
  {
    name: "Plasma portal",
    price: 200,
    description: "Turn your map portal electric pink.",
  },
  {
    name: "Nebula coat",
    price: 300,
    description: "Recolor Dr. Hex’s lab outfit and hair.",
  },
  {
    name: "Pip’s cruiser",
    price: 400,
    description: "Upgrade the saucer on your map.",
  },
  {
    name: "Pocket slime",
    price: 500,
    description: "A green pet to keep your mission count company.",
  },
  {
    name: "Lab overdrive",
    price: 600,
    description: "Unlock a 32-executor practice reactor.",
  },
  {
    name: "BYTE plus",
    price: 700,
    description: "Show a mentor hint automatically in missions.",
  },
]

export interface Player {
  completed: number
  sqlCompleted: number
  owned: string[]
  enabled: string[]
  sound: boolean
  reduced: boolean
  seenGuide: boolean
}

export const initial: Player = {
  completed: 0,
  sqlCompleted: 0,
  owned: [],
  enabled: [],
  sound: true,
  reduced: false,
  seenGuide: false,
}
const saveKey = "portal-404-v1"

export function xp(player: Player) {
  return player.completed * 500 + player.sqlCompleted * 100
}

export function credits(player: Player) {
  return (
    player.completed * 100 +
    player.sqlCompleted * 20 -
    goods.reduce(
      (sum, item) =>
        player.owned.includes(item.name) ? sum + item.price : sum,
      0,
    )
  )
}

function readSqlCompleted(value: unknown) {
  return Number.isInteger(value) &&
    (value as number) >= 0 &&
    (value as number) <= sqlLessonCount
    ? (value as number)
    : 0
}

export function usePlayer() {
  const [player, setPlayer] = useState(initial)
  const [offline, setOffline] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    // Read the saved profile after mount so the server render stays on `initial`.
    /* eslint-disable react-hooks/set-state-in-effect -- hydration from localStorage */
    try {
      const data = JSON.parse(localStorage.getItem(saveKey) || "null")
      if (
        data &&
        Number.isInteger(data.completed) &&
        data.completed >= 0 &&
        data.completed <= 50 &&
        Array.isArray(data.owned) &&
        Array.isArray(data.enabled)
      ) {
        setPlayer({
          ...initial,
          ...data,
          sqlCompleted: readSqlCompleted(data.sqlCompleted),
          seenGuide: data.seenGuide === true,
        })
      }
    } catch {
      setOffline(true)
    }
    setReady(true)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  function save(next: Player) {
    setPlayer(next)
    try {
      localStorage.setItem(saveKey, JSON.stringify(next))
    } catch {
      setOffline(true)
    }
  }

  return { player, save, offline, ready }
}

let audio: AudioContext | undefined
export function chime(notes = [430, 660]) {
  if (typeof AudioContext === "undefined") return
  audio ??= new AudioContext()
  const ctx = audio
  notes.forEach((hz, i) => {
    const tone = ctx.createOscillator()
    const volume = ctx.createGain()
    const start = ctx.currentTime + i * 0.095
    tone.frequency.value = hz
    volume.gain.setValueAtTime(0.06, start)
    volume.gain.exponentialRampToValueAtTime(0.001, start + 0.27)
    tone.connect(volume).connect(ctx.destination)
    tone.start(start)
    tone.stop(start + 0.3)
  })
}
