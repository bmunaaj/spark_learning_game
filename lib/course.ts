export interface Mission {
  name: string
  teaches: string
  steps: string
  brief: string
  hint: string
  task: Task
}

export type Task =
  | {
      kind: "SQL"
      table: string
      answer: string
      ordered: boolean
      starter?: string
    }
  | { kind: "PySpark" | "Delta SQL"; template: string; answers: string[] }
  | { kind: "Quiz"; options: string[]; correct: number }
  | { kind: "Simulator"; sim: Simulation }

export type Simulation =
  | "layers"
  | "compute"
  | "partition"
  | "shuffle"
  | "history"
  | "medallion"
  | "governance"
  | "recovery"
  | "skew"
  | "final"

function sql(
  name: string,
  teaches: string,
  brief: string,
  hint: string,
  table: string,
  answer: string,
  ordered = false,
  starter?: string,
): Mission {
  return {
    name,
    teaches,
    brief,
    hint,
    steps: "",
    task: { kind: "SQL", table, answer, ordered, starter },
  }
}

function cell(
  name: string,
  teaches: string,
  brief: string,
  hint: string,
  source: string,
  kind: "PySpark" | "Delta SQL" = "PySpark",
): Mission {
  const answers: string[] = []
  const template = source.replace(/\{([^}]+)\}/g, (_, answer: string) => {
    answers.push(answer)
    return "___"
  })
  return {
    name,
    teaches,
    brief,
    hint,
    steps: "",
    task: { kind, template, answers },
  }
}

function quiz(
  name: string,
  teaches: string,
  brief: string,
  hint: string,
  options: string[],
  correct: number,
): Mission {
  return {
    name,
    teaches,
    brief,
    hint,
    steps: "",
    task: { kind: "Quiz", options, correct },
  }
}

function simulation(
  name: string,
  teaches: string,
  brief: string,
  hint: string,
  sim: Simulation,
): Mission {
  return {
    name,
    teaches,
    brief,
    hint,
    steps: "",
    task: { kind: "Simulator", sim },
  }
}

export const dimensions = [
  {
    name: "Galactic Headquarters",
    short: "Galactic HQ",
    topic: "Databricks fundamentals",
    intro:
      "Learn the Databricks basics and get the central lakehouse back online.",
  },
  {
    name: "Cluster Planet",
    topic: "Spark architecture",
    intro:
      "Stabilize the memory reactor and distribute work across a Spark cluster.",
  },
  {
    name: "DataFrame Dimension",
    topic: "DataFrames",
    intro:
      "Untangle the alien census with projections, filters and window functions.",
  },
  {
    name: "SQL Civilization",
    topic: "Spark SQL",
    intro:
      "Recover the lost language of the SQL civilization, one query at a time.",
  },
  {
    name: "Delta Time Machine",
    topic: "Delta Lake",
    intro: "Use the Delta transaction log to undo a truly historic mistake.",
  },
  {
    name: "Medallion Galaxy",
    topic: "Medallion architecture",
    intro:
      "Turn cosmic debris into trustworthy Bronze, Silver and Gold tables.",
  },
  {
    name: "Unity Citadel",
    topic: "Unity Catalog",
    intro: "Protect the galaxy’s data with least privilege and Unity Catalog.",
  },
  {
    name: "Infinite Stream",
    topic: "Structured Streaming",
    intro: "Tame an endless stream of pizza orders, late events and retries.",
  },
  {
    name: "Automation Factory",
    topic: "Lakeflow",
    intro: "Repair broken Lakeflow jobs, dependencies and quality checks.",
  },
  {
    name: "The Final Singularity",
    short: "Final Singularity",
    topic: "Production engineering",
    intro: "Beat Director Null by building a reliable, efficient lakehouse.",
  },
]

const draft: Mission[] = [
  sql(
    "Welcome to the IDA",
    "This mission teaches your first SQL query: how to read every row and column from a table. `SELECT *` means every column, `FROM` names the table, and the `___` in the cell is where that table name goes. Running the cell is how a notebook asks for the rows.",
    "Welcome, recruit! I’ve lost 50 universes and my reading glasses. Run a query that returns every column and row from the portals table.",
    "A Databricks notebook runs cells against compute. In this practice cell, SELECT * means all columns. Replace ___ with the table name.",
    "portals",
    "SELECT * FROM portals",
  ),
  sql(
    "Notebook Bootcamp",
    "This mission teaches how to ask for one column. The blank after `SELECT` is the column name. Writing `world` there returns that column for every row.",
    "Pip needs a list of world names. Return just the world column for every portal.",
    "Project one column by placing its name after SELECT. Keep the FROM clause.",
    "portals",
    "SELECT world FROM portals",
  ),
  quiz(
    "Meet the Lakehouse",
    "This mission teaches what a lakehouse is for. One shared set of tables can serve SQL analysts and Spark engineers at the same time.",
    "Pip asks: why can both our SQL analysts and Spark engineers work on the same data in a lakehouse?",
    "A lakehouse combines lake storage with transactional table management and analytics.",
    [
      "Each user gets a private CSV",
      "Shared tables support multiple workloads",
      "The driver keeps every table in memory",
    ],
    1,
  ),
  simulation(
    "First Contact",
    "This mission teaches the path a request takes in Databricks. A notebook sends the work to compute, and compute reads and writes the data that stays saved.",
    "BYTE has three loose cables. Connect the components from a notebook request down to the stored data.",
    "A notebook sends work to compute. Compute reads and writes persistent data.",
    "layers",
  ),
  sql(
    "The Portal Guardian",
    "This mission teaches row filters. `WHERE` keeps only the rows that match a condition. Text such as offline is written in single quotes.",
    "The Guardian wants proof we know what’s broken. Return only the world names whose status is offline.",
    "WHERE filters rows. Text literals such as 'offline' need single quotes.",
    "portals",
    "SELECT world FROM portals WHERE status = 'offline'",
    false,
    "SELECT ___\nFROM portals\nWHERE status = ___;",
  ),

  quiz(
    "Who’s Driving?",
    "This mission teaches who is in charge on a Spark cluster. The driver builds the plan and sends tasks. Executors are the workers that run those tasks.",
    "Pip has appointed himself executor-in-chief. What actually coordinates stages and sends tasks to executors?",
    "Executors run tasks; one process builds the execution plan and schedules the work.",
    ["The driver", "A Delta file", "The garbage collector"],
    0,
  ),
  simulation(
    "Reactor Meltdown",
    "This mission teaches how memory and partition size work together. Each task handles one partition. Smaller partitions use less memory on an executor, and very tiny partitions create so many tasks that scheduling them gets expensive.",
    "The Garbage Collector is eating our furniture. Give each executor enough memory without blowing our credit budget.",
    "A task processes one partition at a time. Smaller partitions reduce task memory; too many add scheduling overhead.",
    "compute",
  ),
  cell(
    "Lost in Partition",
    "This mission teaches `repartition`. It reshuffles the rows so they spread evenly across the number of partitions you choose. Here that number is 8.",
    "Rebalance a severely uneven DataFrame into eight partitions using a full shuffle.",
    "repartition redistributes records; coalesce typically reduces partitions without a full shuffle.",
    "balanced = events.{repartition}({8})",
  ),
  cell(
    "Cache Me If You Can",
    "This mission teaches lazy evaluation and caching. Spark waits until an action such as `count` actually runs the work. `cache` keeps that result for the next step, and `unpersist` releases it when you are done.",
    "Two experiments reuse the very same DataFrame. Cache it, count it to materialize the cache, then release the blocks.",
    "Transformations are lazy. An action such as count triggers execution. Use unpersist to release cached data.",
    "events.{cache}()\nevents.{count}()\nrun_experiments(events)\nevents.{unpersist}()",
  ),
  simulation(
    "The Partition Beast",
    "This mission teaches how to split a huge dataset into tasks. More partitions make each task smaller. The goal is tasks the workers can finish, while the driver can still schedule them.",
    "The beast hoards a terabyte of space dust. Distribute the work without flooding the driver with tiny tasks.",
    "Increase partitions enough to avoid huge tasks, but watch the scheduling limit.",
    "partition",
  ),

  sql(
    "Census of the Weird",
    "This mission teaches grouping. `GROUP BY id` makes one group per id, `COUNT(*)` sizes that group, and `HAVING` keeps only groups with more than one row.",
    "Inspect the census DataFrame as a SQL view. Return each id with its row count, but only for IDs that appear more than once.",
    "GROUP BY id creates one group per ID. HAVING filters groups after COUNT(*).",
    "census",
    "SELECT id, COUNT(*) FROM census GROUP BY id HAVING COUNT(*) > 1",
  ),
  sql(
    "The Duplicate Alien Invasion",
    "This mission teaches how to keep the newest copy when an id repeats. `ROW_NUMBER()` numbers the rows inside each id, newest `updated` first, and you keep the row numbered 1.",
    "Fourteen billion tax refunds! Keep the newest record per id using the unique updated timestamp. Return id, name and updated, sorted by id. Check your result count.",
    "Use ROW_NUMBER() OVER (PARTITION BY id ORDER BY updated DESC) in a subquery. Keep row 1 outside it. Arbitrary deduplication can retain stale data.",
    "census",
    "SELECT id, name, updated FROM (SELECT *, ROW_NUMBER() OVER (PARTITION BY id ORDER BY updated DESC) AS rn FROM census) WHERE rn = 1 ORDER BY id",
    true,
  ),
  cell(
    "Shape Shifters",
    "This mission teaches two everyday DataFrame steps. `filter` keeps rows that match a condition. `select` chooses the output columns, in the order you list them.",
    "Filter the events DataFrame to positive amounts, then project id and amount in that order.",
    "filter accepts a SQL condition string. select chooses the output columns.",
    'valid = events.{filter}("amount > 0").{select}("id", "amount")',
  ),
  cell(
    "Lord Duplicate",
    "This mission teaches the same newest-row fix in PySpark. A window groups by `id` and sorts by `updated`. `row_number` marks the first row, and you keep that one.",
    "Port the census fix to PySpark. Partition by id, sort by updated descending and retain only the first row.",
    "A Window defines the group and order. row_number assigns a unique sequence starting at 1.",
    'w = Window.{partitionBy}("id").orderBy(col("updated").{desc}())\nclean = (census.withColumn("rn", {row_number}().over(w))\n               .filter("rn = {1}").drop("rn"))',
  ),
  simulation(
    "The Shuffle Monster",
    "This mission teaches a broadcast join. Spark copies the small lookup to every executor, so the giant table can stay put during the join.",
    "Join a tiny lookup table to a giant event stream. Fit the lookup in each executor and avoid shuffling the giant table.",
    "A broadcast join replicates a small side. It must fit in the memory of every executor.",
    "shuffle",
  ),

  sql(
    "Select Your Species",
    "This mission teaches `DISTINCT`. It collapses repeated values so each species shows up once in the result.",
    "List each distinct species just once. The council only has so many chairs.",
    "DISTINCT removes duplicate output rows.",
    "aliens",
    "SELECT DISTINCT species FROM aliens",
  ),
  quiz(
    "The Null Hypothesis",
    "This mission teaches missing values. In SQL a missing value is `NULL`, and `IS NULL` is the check that finds those rows.",
    "Director Null hid the species of several aliens. Which SQL predicate finds these rows?",
    "NULL represents missing information; ordinary equality against it yields unknown.",
    ["species = NULL", "species = 'NULL'", "species IS NULL"],
    2,
  ),
  sql(
    "The Great Aggregation",
    "This mission teaches totals per group. `SUM` adds the credits inside each species, `GROUP BY` builds the groups, and `ORDER BY ... DESC` puts the largest total first.",
    "Return each species with its total credits, highest total first.",
    "Use SUM, GROUP BY and ORDER BY with DESC.",
    "aliens",
    "SELECT species, SUM(credits) FROM aliens GROUP BY species ORDER BY SUM(credits) DESC",
    true,
  ),
  sql(
    "Close Encounters",
    "This mission teaches an inner join. A row stays in the result when `orders.customer` matches `aliens.id`, and the result can show columns from both tables.",
    "For each matching order, return the customer name and pizza. Match orders.customer to aliens.id.",
    "An INNER JOIN keeps only matching pairs. Qualify columns using the table name.",
    "aliens, orders",
    "SELECT aliens.name, orders.pizza FROM aliens JOIN orders ON aliens.id = orders.customer",
  ),
  sql(
    "Council of Engineers",
    "This mission teaches a left join. Every alien stays in the result, including aliens with no orders. Counting the order id gives 0 for those aliens.",
    "Interview time! Return every alien name and number of orders, including aliens with zero orders.",
    "LEFT JOIN preserves aliens without orders. COUNT(orders.id) ignores NULL. Group by alien id and name.",
    "aliens, orders",
    "SELECT aliens.name, COUNT(orders.id) FROM aliens LEFT JOIN orders ON aliens.id = orders.customer GROUP BY aliens.id, aliens.name",
  ),

  cell(
    "Log Archaeology",
    "This mission teaches the Delta transaction log. `DESCRIBE HISTORY` lists every saved change to the table, so you can see what happened before you change anything.",
    "Inspect the commit history of the genes Delta table before anyone touches the time machine.",
    "The Delta transaction log tracks versions. DESCRIBE HISTORY shows recorded operations.",
    "{DESCRIBE} {HISTORY} genes;",
    "Delta SQL",
  ),
  cell(
    "A Glimpse of the Past",
    "This mission teaches time travel. `VERSION AS OF` reads the table as it was at an older version, and the current table stays as it is.",
    "The overwrite happened at version 3. Query all rows as they were at version 2.",
    "Time travel reads a snapshot without modifying the current table.",
    "SELECT * FROM genes {VERSION} AS OF {2};",
    "Delta SQL",
  ),
  cell(
    "Yesterday Was Better",
    "This mission teaches how to undo a bad overwrite. Check history, count the older version, then `RESTORE` the table to that version. Restore writes a new commit that brings the old rows back.",
    "An employee overwrote the genetic archive. Inspect history, count the rows at version 2, restore it, then count the current rows.",
    "RESTORE TABLE creates a new commit; it does not rewind the log. Check the historical and restored counts match. Old files must still exist.",
    "DESCRIBE {HISTORY} genes;\nSELECT COUNT(*) FROM genes VERSION AS OF {2};\n{RESTORE} TABLE genes TO VERSION AS OF {2};\nSELECT {COUNT}(*) FROM genes;",
    "Delta SQL",
  ),
  cell(
    "The Schema Shifter",
    "This mission teaches adding a new column while appending. `mergeSchema` lets `antenna_count` land in the Delta table, and the rows already stored stay in place.",
    "The latest aliens have a new antenna_count column. Allow additive schema evolution for this append only.",
    "Set mergeSchema on the individual write. Do not overwrite history to add columns.",
    'aliens.write.format("delta").mode("{append}") \\\n    .option("{mergeSchema}", "true").saveAsTable("genes")',
  ),
  simulation(
    "The Time Destroyer",
    "This mission teaches recovering the last good snapshot. Find the version that still has the complete data, restore it, and check that the row count and values match that version.",
    "Recover the last complete snapshot before the destructive overwrite. Validate the new commit against its source.",
    "Find the latest version containing all three IDs and restore it. Verify both row count and values.",
    "history",
  ),

  cell(
    "Bronze Age",
    "This mission teaches the Bronze layer. Bronze keeps every raw record. `append` adds the new batch onto what is already stored.",
    "Preserve all raw readings in a Bronze Delta table without replacing prior batches.",
    "Bronze retains raw events for reprocessing. Append adds records.",
    'raw.write.format("{delta}").mode("{append}").saveAsTable("bronze")',
  ),
  sql(
    "Silver Surfer",
    "This mission teaches the Silver layer. Silver keeps rows that pass checks: an id that is present, and a temperature from 0 through 100.",
    "Return all columns of valid readings: a non-null id and a temperature between 0 and 100 inclusive.",
    "Silver is for validated data. Use IS NOT NULL and BETWEEN.",
    "readings",
    "SELECT * FROM readings WHERE id IS NOT NULL AND temp BETWEEN 0 AND 100",
  ),
  sql(
    "Solid Gold",
    "This mission teaches the Gold layer. Gold turns cleaned rows into a business metric. Here that metric is the average temperature for each sector.",
    "Using the cleaned silver table, report each sector and its average temperature.",
    "Gold tables serve business metrics. AVG ignores NULL values.",
    "silver",
    "SELECT sector, AVG(temp) FROM silver GROUP BY sector",
  ),
  sql(
    "Quarantine Zone",
    "This mission teaches how to collect the rows Silver would reject. A row belongs here when the id is missing, the temperature is missing, or the temperature falls outside 0–100.",
    "Return all columns of the rejected readings: missing IDs, missing temperatures or temperatures outside 0–100.",
    "Use OR to capture any invalid condition. NOT BETWEEN alone misses NULLs.",
    "readings",
    "SELECT * FROM readings WHERE id IS NULL OR temp IS NULL OR temp NOT BETWEEN 0 AND 100",
  ),
  simulation(
    "The Refinery",
    "This mission teaches the order of a medallion pipeline. Data is ingested, kept raw, validated, aggregated, and then published to a dashboard.",
    "Assemble the medallion pipeline in the order data flows, from raw events to a dashboard.",
    "Ingest, retain raw data, validate, aggregate, publish.",
    "medallion",
  ),

  quiz(
    "The Great Hierarchy",
    "This mission teaches Unity Catalog names. A catalog contains schemas, a schema contains tables, and a table is written as `catalog.schema.table`.",
    "Pip stored a sandwich in Unity Catalog. Which is the correct order for a three-part table name?",
    "Catalogs contain schemas. Schemas contain tables and views.",
    ["schema.table.catalog", "catalog.schema.table", "table.catalog.schema"],
    1,
  ),
  cell(
    "Permission Slip",
    "This mission teaches the privileges that let someone reach a table. `USE CATALOG` and `USE SCHEMA` open that path. Reading the rows is a separate privilege.",
    "Let analysts traverse the galaxy catalog and its public schema.",
    "USE CATALOG and USE SCHEMA allow traversal, not access to table rows.",
    "GRANT USE {CATALOG} ON CATALOG galaxy TO analysts;\nGRANT USE {SCHEMA} ON SCHEMA galaxy.public TO analysts;",
    "Delta SQL",
  ),
  cell(
    "Read Only, Please",
    "This mission teaches least privilege. `GRANT SELECT` on one table lets analysts read that table.",
    "Give analysts read access only to galaxy.public.stars.",
    "Grant SELECT at the most specific scope required.",
    "GRANT {SELECT} ON {TABLE} galaxy.public.stars TO analysts;",
    "Delta SQL",
  ),
  cell(
    "Revoke the Invaders",
    "This mission teaches taking a privilege back. `REVOKE` removes the ability to modify one table.",
    "Remove the invaders’ direct ability to modify the stars table.",
    "REVOKE removes a grant. Check inherited privileges separately.",
    "{REVOKE} MODIFY ON TABLE galaxy.public.stars {FROM} invaders;",
    "Delta SQL",
  ),
  simulation(
    "The Gatekeeper",
    "This mission teaches a minimum access chain. Analysts get traversal on the catalog and schema, then `SELECT` on the one table they should read.",
    "Build the minimum read-access chain for analysts, from the widest scope down to one table.",
    "Use only traversal privileges on parents, then SELECT on the target.",
    "governance",
  ),

  cell(
    "Kafka Calling",
    "This mission teaches how a Spark stream starts. `readStream` builds a live DataFrame, the format is Kafka, and `subscribe` names the topic to listen to.",
    "Connect to the pizza Kafka topic using Spark’s streaming reader.",
    "readStream builds a streaming DataFrame. subscribe selects a topic.",
    'orders = (spark.{readStream}.format("{kafka}")\n    .option("kafka.bootstrap.servers", brokers)\n    .option("{subscribe}", "pizza").load())',
  ),
  cell(
    "Micro-Batch Madness",
    "This mission teaches micro-batches. The query writes new rows on a timer, and `checkpointLocation` saves progress so a restart can continue from the last batch.",
    "Write new rows to Delta every 10 seconds. Persist progress to the dedicated checkpoint path.",
    "A processingTime trigger schedules micro-batches. The checkpointLocation stores progress and state for recovery.",
    'query = (orders.{writeStream}.format("delta")\n    .option("{checkpointLocation}", checkpoint)\n    .trigger({processingTime}="10 seconds").start(path))',
  ),
  cell(
    "The Infinite Pizza Dimension",
    "This mission teaches late data and duplicates in a stream. A watermark tells Spark how long to wait for late events. Deduping on `order_id` inside that window keeps one row per order.",
    "Millions of orders per second! Allow 15 minutes of lateness on event_time and deduplicate order_id within the watermark.",
    "withWatermark bounds streaming state using observed event time. dropDuplicatesWithinWatermark (Spark 3.5+) tracks keys across micro-batches. Very late records may be dropped.",
    'unique = (orders.{withWatermark}("event_time", "{15 minutes}")\n    .{dropDuplicatesWithinWatermark}(["order_id"]))',
  ),
  cell(
    "Late for Dinner",
    "This mission teaches event-time windows. After a watermark, events are grouped into five-minute buckets by `event_time`, the time they happened.",
    "Count orders in five-minute event-time windows with a ten-minute lateness allowance.",
    "Group by a window after applying a watermark to its time column.",
    'counts = (orders.withWatermark("event_time", "{10 minutes}")\n    .groupBy({window}("event_time", "{5 minutes}")).count())',
  ),
  simulation(
    "The Streaming Kraken",
    "This mission teaches a safe stream restart. Keep the checkpoint you already have, start the same query again, and confirm the stream continues from the last offset.",
    "The stream crashed mid-delivery. Put the safe restart steps in order. Avoid a second pizza apocalypse.",
    "Keep the existing checkpoint, restart a compatible query, then verify offsets and sink data.",
    "recovery",
  ),

  quiz(
    "Job Interview",
    "This mission teaches job dependencies. The condition “All succeeded” runs a later task only after every task it depends on has succeeded.",
    "A Gold task must run only after both Silver tasks succeed. Which Lakeflow Jobs dependency condition should Pip use?",
    "Require every upstream task to finish successfully.",
    ["All done", "At least one succeeded", "All succeeded"],
    2,
  ),
  cell(
    "Daily Delivery",
    "This mission teaches a Lakeflow streaming table. The `@dp.table` decorator turns a `readStream` into a table the pipeline keeps up to date.",
    "Package this ingestion as a Lakeflow Spark Declarative Pipelines streaming table.",
    "Use the pipelines module’s table decorator with a streaming DataFrame.",
    'from pyspark import pipelines as dp\n\n@dp.{table}\ndef deliveries():\n    return spark.{readStream}.table("raw_orders")',
  ),
  cell(
    "Expect the Unexpected",
    "This mission teaches a data-quality expectation. `expect_or_drop` checks that `id` is present, records the result, and removes rows that fail the check.",
    "Drop invalid rows with a pipeline expectation named valid_id. A valid id must be present.",
    "expect_or_drop records expectation metrics and removes failing rows.",
    '@dp.table\n@dp.{expect_or_drop}("valid_id", "id IS {NOT NULL}")\ndef valid():\n    return spark.readStream.table("deliveries")',
  ),
  sql(
    "Retry Roulette",
    "This mission teaches how to count failed attempts. Filter to rows whose state is failed, then group by the job so each job gets its own failure count.",
    "Find each job with a failed attempt. Return job and the number of failed attempts.",
    "Filter failed states before grouping. Retrying a non-idempotent write can create duplicates.",
    "runs",
    "SELECT job, COUNT(*) FROM runs WHERE state = 'failed' GROUP BY job",
  ),
  cell(
    "The Retry Robot",
    "This mission teaches a retry-safe write. `MERGE` matches on `id` and inserts a row only when that id is new, so running the batch again adds no second copy.",
    "Make retries safe for this insert-only batch. Match on id and insert all columns only for new records. The source has unique IDs.",
    "MERGE INTO matches source and target. WHEN NOT MATCHED handles absent keys.",
    "{MERGE} INTO target t USING batch b ON t.id = b.id\nWHEN NOT {MATCHED} THEN {INSERT} *;",
    "Delta SQL",
  ),

  cell(
    "Adaptive Measures",
    "This mission teaches two switches that tune a query while it runs. Adaptive query execution can change the plan from stats collected during the run. Skew-join handling can split a join partition that is much larger than the others.",
    "Enable adaptive query execution and skew join handling for the Spark session.",
    "AQE adapts plans using runtime statistics. The skewJoin setting lets Spark split eligible oversized join partitions.",
    'spark.conf.set("spark.sql.{adaptive}.enabled", "true")\nspark.conf.set("spark.sql.adaptive.{skewJoin}.enabled", "true")',
  ),
  simulation(
    "The Universe Is Running Out of Memory",
    "This mission teaches data skew. One key can hold most of the rows and fill a single worker. Splitting that hot key into buckets lets several workers share it.",
    "One alien owns 90% of transactions. Read the task metrics and split the hot key across workers before the Memory Devourer strikes.",
    "More shuffle partitions alone won’t split a hot key. Salt it into buckets, replicate corresponding lookup keys and combine partial results. For eligible joins consider AQE or broadcasting a small side.",
    "skew",
  ),
  cell(
    "Small but Mighty",
    "This mission teaches an explicit broadcast hint. Wrapping the tiny lookup in `broadcast` copies it to each executor, so the huge events table stays put for the join.",
    "Join the huge events DataFrame with a verified tiny planets lookup on planet_id. Explicitly hint that the lookup should be broadcast.",
    "broadcast sends the small side to executors, avoiding a large shuffle.",
    'from pyspark.sql.functions import broadcast\nresult = events.{join}({broadcast}(planets), "planet_id")',
  ),
  sql(
    "The Cost of Chaos",
    "This mission teaches filtering on a total. `SUM` and `GROUP BY` build each job’s cost, `HAVING` keeps jobs whose total is over 100, and `ORDER BY` lists the biggest spend first.",
    "Before the final build, return the job and total cost of each job spending over 100 credits. Sort highest spend first.",
    "SUM costs for all attempts. Filter the grouped totals with HAVING.",
    "runs",
    "SELECT job, SUM(cost) FROM runs GROUP BY job HAVING SUM(cost) > 100 ORDER BY SUM(cost) DESC",
    true,
  ),
  simulation(
    "Director Null",
    "This mission teaches how a production pipeline fits together. Events land in Bronze, Spark checks them for Silver, Gold metrics feed SQL, and the build stays inside its budget and its permissions.",
    "Fifty universes. One last pipeline. Route every event into the lakehouse, then secure, validate and tune the build.",
    "Kafka feeds Bronze Delta. Spark validates records for Silver. Gold aggregates feed SQL. Stay within budget and protect every layer.",
    "final",
  ),
]

const actions = [
  "Replace `___` with `portals`. Press Run cell.",
  "Replace `___` with `world`. Press Run cell.",
  "Choose the answer about shared tables serving more than one kind of work.",
  "Add Notebook, then Compute, then Delta table. Press Test pipeline.",
  "The cell has two blanks. Type `world` in the first blank. Type `'offline'` in the second blank, and keep the quote marks. Press Run cell.",
  "Choose The driver.",
  "Move Executors and Shuffle partitions until both memory bars stay under their limits and the credit cost stays inside the budget. Press Run simulation.",
  "Replace the blanks with `repartition` and `8`. Press Check cell.",
  "Replace the blanks, in order, with `cache`, `count`, and `unpersist`. Press Check cell.",
  "Raise Shuffle partitions until the executor bar fits under 8 GB. Lower them if the driver bar passes 4 GB or the cost passes the budget. Press Run simulation.",
  "Replace `___` with `id, COUNT(*)`. On new lines after `FROM census`, add `GROUP BY id` and `HAVING COUNT(*) > 1`. Press Run cell.",
  "In a subquery, number the rows with `ROW_NUMBER() OVER (PARTITION BY id ORDER BY updated DESC)`. Outside it, keep the row numbered 1, return `id`, `name`, and `updated`, and sort by `id`. Press Run cell.",
  "Replace the blanks with `filter` and `select`. Press Check cell.",
  "Replace the blanks with `partitionBy`, `desc`, `row_number`, and `1`. Press Check cell.",
  "Turn on Broadcast the 2 GB lookup. Set the sliders so both memory bars fit and the cost stays in budget. Press Run simulation.",
  "Replace `___` with `DISTINCT species`. Press Run cell.",
  "Choose `species IS NULL`.",
  "Replace `___` with `species, SUM(credits)`. After `FROM aliens`, add `GROUP BY species` and `ORDER BY SUM(credits) DESC`. Press Run cell.",
  "Return `aliens.name` and `orders.pizza`. Join the tables with `JOIN orders ON aliens.id = orders.customer`. Press Run cell.",
  "Use `LEFT JOIN orders ON aliens.id = orders.customer` so aliens with no orders remain. Return `aliens.name` and `COUNT(orders.id)`, and add `GROUP BY aliens.id, aliens.name`. Press Run cell.",
  "Replace the blanks with `DESCRIBE` and `HISTORY`. Press Check cell.",
  "Replace the blanks with `VERSION` and `2`. Press Check cell.",
  "Replace the blanks with `HISTORY`, `2`, `RESTORE`, and `COUNT`. Press Check cell.",
  "Replace the blanks with `append` and `mergeSchema`. Press Check cell.",
  "Select v2, the last version that still lists Hex, Pip, and BYTE. Press Restore v2, then Validate production.",
  "Replace the blanks with `delta` and `append`. Press Check cell.",
  "Replace `___` with `*`. After `FROM readings`, add `WHERE id IS NOT NULL AND temp BETWEEN 0 AND 100`. Press Run cell.",
  "Replace `___` with `sector, AVG(temp)`. After `FROM silver`, add `GROUP BY sector`. Press Run cell.",
  "Replace `___` with `*`. After `FROM readings`, add `WHERE id IS NULL OR temp IS NULL OR temp NOT BETWEEN 0 AND 100`. Press Run cell.",
  "Add Source events, then Bronze, then Silver, then Gold, then Dashboard. Press Test pipeline.",
  "Choose `catalog.schema.table`.",
  "Replace the blanks with `CATALOG` and `SCHEMA`. Press Check cell.",
  "Replace the blanks with `SELECT` and `TABLE`. Press Check cell.",
  "Replace the blanks with `REVOKE` and `FROM`. Press Check cell.",
  "Add USE CATALOG, then USE SCHEMA, then SELECT on table. Press Test pipeline.",
  "Replace the blanks with `readStream`, `kafka`, and `subscribe`. Press Check cell.",
  "Replace the blanks with `writeStream`, `checkpointLocation`, and `processingTime`. Press Check cell.",
  "Replace the blanks with `withWatermark`, `15 minutes`, and `dropDuplicatesWithinWatermark`. Press Check cell.",
  "Replace the blanks with `10 minutes`, `window`, and `5 minutes`. Press Check cell.",
  "Add Check failure logs, then Locate existing checkpoint, then Restart compatible query, then Validate sink and offsets. Press Test pipeline.",
  "Choose All succeeded.",
  "Replace the blanks with `table` and `readStream`. Press Check cell.",
  "Replace the blanks with `expect_or_drop` and `NOT NULL`. Press Check cell.",
  "Replace `___` with `job, COUNT(*)`. After `FROM runs`, add `WHERE state = 'failed'` and `GROUP BY job`. Press Run cell.",
  "Replace the blanks with `MERGE`, `MATCHED`, and `INSERT`. Press Check cell.",
  "Replace the blanks with `adaptive` and `skewJoin`. Press Check cell.",
  "Raise Hot key salt buckets above 1. Set executors and partitions so both memory bars fit and the cost stays in budget. Press Run simulation.",
  "Replace the blanks with `join` and `broadcast`. Press Check cell.",
  "Replace `___` with `job, SUM(cost)`. After `FROM runs`, add `GROUP BY job`, `HAVING SUM(cost) > 100`, and `ORDER BY SUM(cost) DESC`. Press Run cell.",
  "Add the pieces from 50 alien universes through Databricks SQL, in that order. Check the four controls for governance, quality, recovery, and performance. Leave Always-on oversized cluster unchecked so the cost stays at or under 80. Press Test pipeline.",
]

export const missions: Mission[] = draft.map((mission, index) => ({
  ...mission,
  steps: actions[index],
}))

export function numberLabel(n: number) {
  return String(n).padStart(2, "0")
}
