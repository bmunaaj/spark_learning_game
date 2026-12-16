import { Suspense } from "react"
import { Game } from "@/components/game"

export default function Page() {
  return (
    <Suspense fallback={<p className="p-8">Opening portals…</p>}>
      <Game />
    </Suspense>
  )
}
