import { test } from "node:test"
import assert from "node:assert/strict"
import initSqlJs from "sql.js"
import { sqlChapters, sqlLessonCount, sqlLessons } from "../lib/sql-course"
import { checkSqlLesson } from "../lib/sql-engine"
import { checkQuery } from "../lib/notebook"

test("query moon has 11 chapters and 33 unique lessons", () => {
  assert.equal(sqlChapters.length, 11)
  assert.equal(sqlLessons.length, 33)
  assert.equal(sqlLessonCount, 33)
  assert.equal(new Set(sqlLessons.map((lesson) => lesson.name)).size, 33)
  assert.ok(
    sqlLessons.every((lesson) =>
      lesson.teaches.startsWith("This lesson teaches"),
    ),
  )
  assert.ok(sqlLessons.every((lesson) => lesson.steps.length > 10))
  assert.deepEqual(
    sqlChapters.map((chapter) => chapter.name),
    [
      "Introduction",
      "Tables",
      "Constraints",
      "CRUD",
      "Basic Queries",
      "Structuring",
      "Aggregations",
      "Subqueries",
      "Normalization",
      "Joins",
      "Performance",
    ],
  )
})

test("every query moon SQL answer passes and incomplete work fails", async () => {
  const SQL = await initSqlJs()
  for (const { name, task } of sqlLessons) {
    if (task.kind === "Quiz") {
      assert.ok(task.options[task.correct], name)
      continue
    }
    const passed = checkSqlLesson(SQL, { ...task, source: task.answer })
    assert.equal(passed.pass, true, `${name}: ${passed.message}`)
    const failed = checkSqlLesson(SQL, { ...task, source: "SELECT 1" })
    assert.equal(failed.pass, false, `${name}: SELECT 1 should fail`)
  }
})

test("constraint probes reject tables missing keys", async () => {
  const SQL = await initSqlJs()
  const keys = sqlLessons.find(
    (lesson) => lesson.name === "Keys That Cannot Vanish",
  )
  const ships = sqlLessons.find(
    (lesson) => lesson.name === "Crew Belong to Ships",
  )
  assert.equal(keys?.task.kind, "SQL")
  assert.equal(ships?.task.kind, "SQL")
  if (keys?.task.kind !== "SQL" || ships?.task.kind !== "SQL") return
  assert.equal(
    checkSqlLesson(SQL, {
      ...keys.task,
      source: "CREATE TABLE crew (id INTEGER, name TEXT)",
    }).pass,
    false,
  )
  assert.equal(
    checkSqlLesson(SQL, {
      ...ships.task,
      source:
        "CREATE TABLE crew (id INTEGER PRIMARY KEY, name TEXT NOT NULL, ship_id INTEGER)",
    }).pass,
    false,
  )
})

test("campaign engine still rejects writes", async () => {
  const SQL = await initSqlJs()
  assert.throws(() => checkQuery(SQL, { source: "DROP TABLE aliens" }))
  assert.throws(() =>
    checkQuery(SQL, { source: "CREATE TABLE moons (id INTEGER)" }),
  )
  assert.throws(() =>
    checkQuery(SQL, {
      source: "INSERT INTO portals VALUES (9, 'X', 'online')",
    }),
  )
})
