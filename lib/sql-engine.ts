import type { Database, SqlJsStatic } from "sql.js"
import type { DataTable, Output } from "./notebook"

export type SqlMode = "query" | "schema" | "state" | "constraint" | "plan"

export interface SqlCheck {
  source: string
  setup: string
  mode: SqlMode
  answer: string
  check?: string
  ordered?: boolean
  statements?: number
  probes?: string[]
  valid?: string[]
  expect?: string
}

const allowed = /^(create|alter|insert|update|delete|select|with|explain)\b/i
const blocked = /\b(attach|detach|pragma|load_extension)\b/i

export function splitStatements(source: string) {
  const statements: string[] = []
  let current = ""
  let quote: "'" | '"' | null = null
  for (let i = 0; i < source.length; i++) {
    const ch = source[i]
    if (quote) {
      current += ch
      if (ch === quote) {
        if (source[i + 1] === quote) current += source[++i]
        else quote = null
      }
      continue
    }
    if (ch === "'" || ch === '"') {
      quote = ch
      current += ch
      continue
    }
    if (ch === ";") {
      const trimmed = current.trim()
      if (trimmed) statements.push(trimmed)
      current = ""
      continue
    }
    current += ch
  }
  const trimmed = current.trim()
  if (trimmed) statements.push(trimmed)
  return statements
}

function explainSql(raw: string) {
  if (/no such column/i.test(raw))
    return `This statement did not run. ${raw} Use a column from the lesson tables.`
  if (/foreign key/i.test(raw))
    return `This statement did not run. ${raw} Match the parent key, or add the missing FOREIGN KEY.`
  if (/unique|primary key/i.test(raw))
    return `This statement did not run. ${raw}`
  if (/syntax error/i.test(raw))
    return "This statement did not run. Check the SQL keywords, commas, and single quotes around text."
  return `This statement did not run. ${raw}`
}

function signature(result: DataTable | undefined, ordered?: boolean) {
  if (!result) return "null"
  const rows = result.values.map((row) => JSON.stringify(row))
  return JSON.stringify({
    columns: result.columns,
    rows: ordered ? rows : rows.sort(),
  })
}

function lastResult(db: Database, sql: string) {
  const results = db.exec(sql)
  return results.at(-1)
}

function openDb(SQL: SqlJsStatic, setup: string) {
  const db = new SQL.Database()
  db.run("PRAGMA foreign_keys = ON")
  if (setup.trim()) db.exec(setup)
  return db
}

function runStatements(db: Database, statements: string[]) {
  let data: DataTable | undefined
  for (const statement of statements) {
    const results = db.exec(statement)
    if (results[0]) data = results[0]
  }
  return data
}

function guard(source: string, limit: number) {
  const statements = splitStatements(source)
  if (statements.length === 0) throw new Error("Write a SQL statement first.")
  if (statements.length > limit)
    throw new Error(
      `Run at most ${limit} statement${limit === 1 ? "" : "s"} in this cell.`,
    )
  for (const statement of statements) {
    if (blocked.test(statement) || !allowed.test(statement))
      throw new Error(
        "Use CREATE, ALTER, INSERT, UPDATE, DELETE, SELECT, WITH, or EXPLAIN.",
      )
  }
  return statements
}

function compare(
  data: DataTable | undefined,
  expected: DataTable | undefined,
  ordered?: boolean,
) {
  return signature(data, ordered) === signature(expected, ordered)
}

function mismatch(
  data: DataTable | undefined,
  expected: DataTable | undefined,
) {
  if (!expected) return "Check the rows this lesson asked for."
  const want = expected.columns.join(", ")
  const wantCount = expected.values.length
  const count = data?.values.length ?? 0
  if (!data || count === 0)
    return `This returned no rows. The lesson sample has ${wantCount} matching row${wantCount === 1 ? "" : "s"} in ${want}.`
  const got = data.columns.join(", ")
  if (got !== want)
    return `This returned the columns ${got}. Return only ${want}.`
  if (count !== wantCount)
    return `The columns are right. This returned ${count} rows, and the sample needs ${wantCount}.`
  return "The columns and row count match, and the values differ. Check the statement and the sort."
}

export function checkSqlLesson(SQL: SqlJsStatic, task: SqlCheck): Output {
  const limit = task.statements ?? 1
  let statements: string[]
  try {
    statements = guard(task.source, limit)
  } catch (error) {
    return {
      pass: false,
      message: error instanceof Error ? error.message : "SQL error",
    }
  }

  const student = openDb(SQL, task.setup)
  try {
    let data: DataTable | undefined
    try {
      data = runStatements(student, statements)
    } catch (error) {
      const raw = error instanceof Error ? error.message : "SQL error"
      return { pass: false, message: explainSql(raw) }
    }

    if (task.mode === "query") {
      const expectedDb = openDb(SQL, task.setup)
      try {
        const expected = lastResult(expectedDb, task.answer)
        const pass = compare(data, expected, task.ordered)
        const count = data?.values.length ?? 0
        return {
          data,
          pass,
          message: pass
            ? `${count} row${count === 1 ? "" : "s"} returned. Query Moon checks passed.`
            : mismatch(data, expected),
        }
      } finally {
        expectedDb.close()
      }
    }

    if (task.mode === "constraint") {
      for (const probe of task.probes ?? []) {
        const probeDb = openDb(SQL, task.setup)
        try {
          runStatements(probeDb, statements)
          probeDb.exec(probe)
          return {
            pass: false,
            message:
              "A forbidden row was accepted. Add the missing PRIMARY KEY, NOT NULL, UNIQUE, CHECK, or FOREIGN KEY.",
          }
        } catch {
          /* probe must fail */
        } finally {
          probeDb.close()
        }
      }
      for (const statement of task.valid ?? []) {
        try {
          student.run(statement)
        } catch (error) {
          const raw = error instanceof Error ? error.message : "SQL error"
          return {
            pass: false,
            message: `A valid row was rejected. ${explainSql(raw)}`,
          }
        }
      }
      if (task.check) {
        const expectedDb = openDb(SQL, task.setup)
        try {
          expectedDb.exec(task.answer)
          for (const statement of task.valid ?? []) expectedDb.run(statement)
          const actual = lastResult(student, task.check)
          const expected = lastResult(expectedDb, task.check)
          const pass = compare(actual, expected, true)
          return {
            data: actual,
            pass,
            message: pass
              ? "Constraints held, and valid rows still save."
              : mismatch(actual, expected),
          }
        } finally {
          expectedDb.close()
        }
      }
      return {
        pass: true,
        message: "Constraints held, and valid rows still save.",
      }
    }

    if (task.mode === "plan") {
      const planSql = task.check ?? task.answer
      let plan: DataTable | undefined
      try {
        plan = lastResult(student, `EXPLAIN QUERY PLAN ${planSql}`)
      } catch (error) {
        const raw = error instanceof Error ? error.message : "SQL error"
        return { pass: false, message: explainSql(raw) }
      }
      const detail = (plan?.values ?? [])
        .map((row) => String(row.at(-1) ?? ""))
        .join(" ")
      const needle = task.expect ?? ""
      const pass = needle.length > 0 && detail.includes(needle)
      return {
        data: plan,
        pass,
        message: pass
          ? "The query plan uses the index this lesson asked for."
          : `The plan is ${detail || "empty"}. Create the index that lets SQLite avoid a full table scan.`,
      }
    }

    const check = task.check
    if (!check)
      return { pass: false, message: "This lesson is missing a check query." }
    const expectedDb = openDb(SQL, task.setup)
    try {
      expectedDb.exec(task.answer)
      let actual: DataTable | undefined
      try {
        actual = lastResult(student, check)
      } catch (error) {
        const raw = error instanceof Error ? error.message : "SQL error"
        return { pass: false, message: explainSql(raw) }
      }
      const expected = lastResult(expectedDb, check)
      const pass = compare(actual, expected, task.ordered ?? true)
      return {
        data: actual,
        pass,
        message: pass
          ? "The database matches the lesson sample."
          : mismatch(actual, expected),
      }
    } finally {
      expectedDb.close()
    }
  } finally {
    student.close()
  }
}
