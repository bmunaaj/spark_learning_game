import initSqlJs from "sql.js"
import { checkQuery, type Query } from "./notebook"
import { checkSqlLesson, type SqlCheck } from "./sql-engine"

type WorkerMessage =
  ({ course?: "campaign" } & Query) | ({ course: "sql" } & SqlCheck)

self.onmessage = async ({ data }: MessageEvent<WorkerMessage>) => {
  try {
    const wasm = new URL("sql.js/dist/sql-wasm-browser.wasm", import.meta.url)
    const SQL = await initSqlJs({ locateFile: () => wasm.href })
    self.postMessage(
      data.course === "sql" ? checkSqlLesson(SQL, data) : checkQuery(SQL, data),
    )
  } catch (error) {
    self.postMessage({
      pass: false,
      message: error instanceof Error ? error.message : "SQL error",
    })
  }
}
