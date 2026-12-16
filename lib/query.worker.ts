import initSqlJs from "sql.js"
import { checkQuery, type Query } from "./notebook"

self.onmessage = async ({ data }: MessageEvent<Query>) => {
  try {
    const wasm = new URL("sql.js/dist/sql-wasm-browser.wasm", import.meta.url)
    const SQL = await initSqlJs({ locateFile: () => wasm.href })
    self.postMessage(checkQuery(SQL, data))
  } catch (error) {
    self.postMessage({
      pass: false,
      message: error instanceof Error ? error.message : "SQL error",
    })
  }
}
