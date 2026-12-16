import type { SqlJsStatic, SqlValue } from "sql.js"

export interface DataTable {
  columns: string[]
  values: SqlValue[][]
}

export const catalog: Record<string, DataTable> = {
  portals: {
    columns: ["id", "world", "status"],
    values: [
      [1, "Galactic HQ", "online"],
      [2, "Cluster Planet", "offline"],
      [3, "Xenon", "offline"],
    ],
  },
  census: {
    columns: ["id", "name", "updated"],
    values: [
      [1, "Pip", 1],
      [2, "Hex", 1],
      [1, "Pip Jr", 3],
      [3, "Blob", 1],
      [2, "Dr. Hex", 2],
      [1, "Pip II", 2],
    ],
  },
  aliens: {
    columns: ["id", "name", "species", "credits"],
    values: [
      [1, "Pip", "Blob", 80],
      [2, "Hex", "Volt", 120],
      [3, "Zing", "Blob", 70],
      [4, "Oo", null, 50],
    ],
  },
  orders: {
    columns: ["id", "customer", "pizza"],
    values: [
      [8, 1, "Meteor"],
      [9, 2, "Plasma"],
      [10, 1, "Lava"],
      [11, 7, "Mystery"],
    ],
  },
  readings: {
    columns: ["id", "sector", "temp"],
    values: [
      [1, "A", 0],
      [2, "B", 100],
      [3, "B", -4],
      [null, "B", 55],
      [4, "A", null],
      [5, "A", 102],
      [6, "A", 48],
    ],
  },
  silver: {
    columns: ["id", "sector", "temp"],
    values: [
      [1, "A", 0],
      [2, "B", 100],
      [6, "A", 48],
    ],
  },
  runs: {
    columns: ["id", "job", "state", "cost"],
    values: [
      [1, "Extract", "failed", 65],
      [2, "Extract", "success", 70],
      [3, "Clean", "success", 100],
      [4, "Load", "failed", 120],
      [5, "Load", "failed", 75],
    ],
  },
}

const extraRows: Record<string, SqlValue[][]> = {
  portals: [
    [4, "Null", "online"],
    [5, "Forgotten", "offline"],
  ],
  census: [
    [2, "Hex II", 4],
    [4, "Fuzz", 1],
  ],
  aliens: [
    [5, "Pip", "Ice", 37],
    [6, "Fae", "Volt", 13],
  ],
  orders: [[12, 5, "Mud"]],
  readings: [
    [8, "A", 10],
    [9, "B", null],
    [10, "C", 143],
  ],
  silver: [[8, "A", 19]],
  runs: [[6, "Clean", "failed", 10]],
}

export interface Query {
  source: string
  answer?: string
  ordered?: boolean
}

export interface Output {
  data?: DataTable
  message: string
  pass: boolean
}

function explainSql(raw: string) {
  if (/no such column/i.test(raw))
    return `This query did not run. ${raw} Use a column from the catalog.`
  if (/syntax error/i.test(raw))
    return "This query did not run. Keep this order: SELECT, then FROM, then WHERE. Put text in single quotes, such as 'offline'."
  return `This query did not run. ${raw}`
}

function explainMismatch(
  data: DataTable | undefined,
  expected: DataTable | undefined,
) {
  if (!expected) return "Check your selected columns, filters and row order."
  const want = expected.columns.join(", ")
  const wantCount = expected.values.length
  const count = data?.values.length ?? 0
  if (!data || count === 0)
    return `This returned no rows. The sample for this mission has ${wantCount} matching row${wantCount === 1 ? "" : "s"} in ${want}.`
  const got = data.columns.join(", ")
  if (got !== want)
    return `This returned the columns ${got}. Return only ${want}.`
  if (count !== wantCount)
    return `The columns are right. This returned ${count} rows, and the sample needs ${wantCount}. Change the filter.`
  return "The columns and row count match, and the values differ. Check the filter and the sort."
}

export function checkQuery(
  SQL: SqlJsStatic,
  { source, answer, ordered }: Query,
): Output {
  if (
    !/^\s*(select|with)\b/i.test(source) ||
    source.trim().replace(/;$/, "").includes(";")
  )
    throw new Error("Run one SELECT query per cell.")

  function run(extra: boolean) {
    const db = new SQL.Database()
    try {
      for (const [name, { columns, values }] of Object.entries(catalog)) {
        db.run(`CREATE TABLE ${name} (${columns.join(",")})`)
        for (const row of extra ? [...values, ...extraRows[name]] : values)
          db.run(
            `INSERT INTO ${name} VALUES (${columns.map(() => "?").join(",")})`,
            row,
          )
      }
      db.run("PRAGMA query_only = ON")
      let data: DataTable | undefined
      try {
        data = db.exec(source)[0]
      } catch (error) {
        const raw = error instanceof Error ? error.message : "SQL error"
        return { error: explainSql(raw) }
      }
      if (!data) return { data, pass: !answer }
      if (!answer) return { data, pass: true }
      const expected = db.exec(answer)[0]
      function signature(result: DataTable) {
        const rows = result.values.map((row) => JSON.stringify(row))
        return JSON.stringify(ordered ? rows : rows.sort())
      }
      return { data, expected, pass: signature(data) === signature(expected) }
    } finally {
      db.close()
    }
  }

  const first = run(false)
  if (first.error) return { pass: false, message: first.error }
  const valid = !!first.pass && (!answer || !!run(true).pass)
  const count = first.data?.values.length ?? 0
  const message = valid
    ? `${count} row${count === 1 ? "" : "s"} returned. ` +
      (answer ? "Both datasets passed!" : "Cell executed.")
    : first.pass
      ? "This matches the rows on screen. New rows would be missed. Filter with a condition that still works when more rows arrive."
      : explainMismatch(first.data, first.expected)
  return { data: first.data, pass: valid, message }
}

export function checkBlanks(
  template: string,
  answers: string[],
  source: string,
) {
  const normalize = (s: string) =>
    s.trim().replace(/\s+/g, " ").replaceAll("'", '"')
  return normalize(source) === normalize(fillBlanks(template, answers))
}

export function fillBlanks(template: string, answers: string[]) {
  let index = 0
  return template.replaceAll("___", () => answers[index++])
}
