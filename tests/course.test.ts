import { test } from "node:test"
import assert from "node:assert/strict"
import initSqlJs from "sql.js"
import { missions, dimensions } from "../lib/course"
import { checkBlanks, checkQuery, fillBlanks } from "../lib/notebook"

test("ten five-mission worlds use the 70/20/10 split", () => {
  assert.equal(dimensions.length, 10)
  assert.equal(missions.length, 50)
  assert.equal(missions.filter((m) => m.task.kind === "Simulator").length, 10)
  assert.equal(missions.filter((m) => m.task.kind === "Quiz").length, 5)
  assert.equal(new Set(missions.map((m) => m.name)).size, 50)
  assert.ok(missions.every((m) => m.teaches.startsWith("This mission teaches")))
  assert.ok(missions.every((m) => m.steps.length > 10))
  const guardian = missions[4]
  assert.equal(guardian.name, "The Portal Guardian")
  assert.equal(
    guardian.task.kind === "SQL" && guardian.task.starter,
    "SELECT ___\nFROM portals\nWHERE status = ___;",
  )
})

test("every notebook exercise has a working solution and rejects incomplete work", async () => {
  const SQL = await initSqlJs()
  for (const { name, task } of missions) {
    if (task.kind === "SQL") {
      assert.equal(
        checkQuery(SQL, { ...task, source: task.answer }).pass,
        true,
        name,
      )
      assert.equal(
        checkQuery(SQL, { ...task, source: "SELECT 1" }).pass,
        false,
        name,
      )
    } else if ("template" in task) {
      assert.ok(task.answers.length > 0)
      assert.ok(
        checkBlanks(
          task.template,
          task.answers,
          fillBlanks(task.template, task.answers),
        ),
        name,
      )
      assert.ok(!checkBlanks(task.template, task.answers, task.template), name)
    } else if (task.kind === "Quiz") assert.ok(task.options[task.correct])
  }
})

test("notebook evaluates query results, including extra data and ordered output", async () => {
  const SQL = await initSqlJs()
  const answer = "SELECT world FROM portals"
  assert.ok(
    checkQuery(SQL, {
      answer,
      source: "select p.world AS destination from portals p;",
    }).pass,
  )
  assert.ok(
    !checkQuery(SQL, {
      answer,
      source: "SELECT world FROM portals WHERE id < 4",
    }).pass,
  )
  assert.ok(
    !checkQuery(SQL, {
      answer,
      source: "SELECT world FROM portals ORDER BY id DESC",
      ordered: true,
    }).pass,
  )
  const guardian = "SELECT world FROM portals WHERE status = 'offline'"
  assert.match(
    checkQuery(SQL, { answer: guardian, source: "SELECT world FROM portals" })
      .message,
    /returned 3 rows/,
  )
  assert.match(
    checkQuery(SQL, {
      answer: guardian,
      source: "SELECT * FROM portals WHERE status = 'offline'",
    }).message,
    /Return only world/,
  )
  assert.match(
    checkQuery(SQL, {
      answer: guardian,
      source: "SELECT world WHERE status = 'offline' FROM portals",
    }).message,
    /did not run/,
  )
  assert.throws(() => checkQuery(SQL, { source: "DROP TABLE aliens" }))
  assert.throws(() => checkQuery(SQL, { source: "SELECT 1;SELECT 2;" }))
})
