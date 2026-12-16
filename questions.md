# Portal 404 — Databricks & Apache Spark
## Zero to Hero — 50 Learning Missions

The questions progressively increase in difficulty, covering Spark fundamentals, Databricks, coding, architecture, troubleshooting and production engineering.

Each dimension contains **4 learning missions and 1 boss battle.** The challenge type is marked on every mission. The XP on a dimension is the total for its five missions, split evenly.

---

# 🟢 Dimension 1 — Databricks Fundamentals

**Difficulty:** Beginner  
**Reward:** 500 XP for the dimension (100 XP per mission)

1. **Multiple choice.** What is Apache Spark, and what problems does it solve?
2. **Multiple choice.** What is Databricks, and how does it differ from Apache Spark?
3. **Multiple choice.** What is the difference between a data warehouse, a data lake, and a data lakehouse?
4. **Architecture.** Drag a Databricks architecture into place: control plane, compute plane (including a SQL warehouse), cloud storage, and Unity Catalog. Put the main workspace objects (notebooks, jobs, catalogs) on that picture.
5. **Boss battle.** Using the parts from mission 4, design a basic Databricks architecture that ingests, processes, stores, and analyzes customer data.

# 🟢 Dimension 2 — Spark Architecture

**Difficulty:** Beginner  
**Reward:** 750 XP for the dimension (150 XP per mission)

6. **Visual simulation.** What is a Spark cluster, and how does distributed computing spread work across it?
7. **Visual simulation.** What are the responsibilities of the driver, worker nodes, and executors?
8. **Multiple choice.** What is a SparkSession, and how does it differ from SparkContext?
9. **Visual simulation.** What are Spark applications, jobs, stages, tasks, and DAGs?
10. **Boss battle.** A cluster has four executors and four cores per executor. The driver is not one of those executors. Each task uses one core (`spark.task.cpus = 1`), speculative execution is off, and one task reads one partition. For a stage of 100 partitions, how many tasks can run at the same time, and how many waves does the stage need?

# 🟢 Dimension 3 — DataFrames and RDDs

**Difficulty:** Beginner  
**Reward:** 1,000 XP for the dimension (200 XP per mission)

11. **Visual simulation.** What is an RDD, and how does Spark provide fault tolerance through lineage?
12. **Multiple choice.** What are the differences between RDDs, DataFrames, and Datasets? Answer for PySpark and for Scala/Java separately.
13. **Coding.** How do `select()`, `filter()`, `withColumn()`, and `drop()` work, and which of them are transformations rather than actions?
14. **Visual simulation.** What is lazy evaluation, and why does Spark use it?
15. **Boss battle.** Read a JSON dataset, define an explicit schema, remove invalid records, and display the cleaned results.

# 🟡 Dimension 4 — Spark SQL and Transformations

**Difficulty:** Intermediate  
**Reward:** 1,250 XP for the dimension (250 XP per mission)

16. **Coding.** How do filters and aggregations treat nulls, how do you read a plan with `explain()`, and how do you reuse a query through a temporary view?
17. **Coding.** What is the difference between `groupBy()`, `agg()`, and window functions?
18. **Coding.** How do inner, left, right, full, semi, and anti joins work?
19. **Coding.** How do `ROW_NUMBER()`, `RANK()`, and `DENSE_RANK()` differ?
20. **Boss battle.** A table of one million transactions has the columns `transaction_id`, `revision_ts`, `customer_id`, `state`, and `amount`. The same `transaction_id` can appear more than once. Keep only the row with the latest `revision_ts` for each `transaction_id`, then find the five customers with the highest total `amount` in each state. The spend total uses one row per `transaction_id`.

# 🟡 Dimension 5 — Delta Lake

**Difficulty:** Intermediate  
**Reward:** 1,500 XP for the dimension (300 XP per mission)

21. **Multiple choice.** What is Delta Lake, and how does it differ from standalone Parquet files, including the transaction log and deletion vectors?
22. **Multiple choice.** What are ACID transactions, and how does Delta Lake support them?
23. **Visual simulation.** What is the purpose of the `_delta_log` directory?
24. **Coding.** How do `MERGE INTO`, `OPTIMIZE`, `VACUUM`, `RESTORE`, and Liquid Clustering (`CLUSTER BY`) work?
25. **Boss battle.** A developer overwrote a production Delta table of five million records. The overwrite added a new commit. Recover the previous version if `VACUUM` has not yet removed those files (default retention is 7 days), and show that the restored row count matches the pre-overwrite version.

# 🟡 Dimension 6 — Medallion Architecture

**Difficulty:** Intermediate  
**Reward:** 1,750 XP for the dimension (350 XP per mission)

26. **Architecture.** Drag raw, cleaned, and business-ready datasets into Bronze, Silver, and Gold. Place schema validation and deduplication on the layer where that work belongs.
27. **Multiple choice.** What data should be stored in the Bronze layer?
28. **Coding.** What transformations and data quality checks should happen in the Silver layer?
29. **Architecture.** Design a Gold star schema for business intelligence: grain, fact, dimensions, and business-friendly names.
30. **Boss battle.** Build an end-to-end pipeline that processes retail fulfillment events from raw JSON into cleaned Delta tables and daily business metrics. Schema validation and deduplication happen inside the Bronze-to-Silver transform.

```mermaid
flowchart TD
    A[Kafka / Cloud Storage] --> B[Bronze]
    B --> C[Silver: schema validation]
    C --> D[Silver: deduplication]
    D --> E[Silver table]
    E --> F[Business aggregations]
    F --> G[Gold]
    G --> H[Databricks SQL Dashboard]
```

# 🟠 Dimension 7 — Unity Catalog and Governance

**Difficulty:** Intermediate–Advanced  
**Reward:** 2,000 XP for the dimension (400 XP per mission)

31. **Architecture.** Unity Catalog is one governance layer across workspaces. Drag catalog, schema, table, volume, storage credential, and external location into place, and attach the problem each object solves.
32. **Coding.** Write SQL that creates a schema in a catalog and reads a table with the three-level name `catalog.schema.table`.
33. **Debugging.** A teammate dropped a table and the underlying files disappeared. Decide whether the table was managed or external, and recover it the right way.
34. **Debugging.** A Gold table is leaking email addresses to analysts who should only see aggregates. Lineage, grants, row filters, and column masks are separate controls. Find which control was skipped and repair the exposure.
35. **Boss battle.** Design a governance model where data engineers can modify Silver tables, analysts can only read Gold tables, and sensitive customer information stays masked.

# 🟠 Dimension 8 — Structured Streaming and Auto Loader

**Difficulty:** Advanced  
**Reward:** 2,500 XP for the dimension (500 XP per mission)

36. **Multiple choice.** What is the difference between batch processing and streaming processing?
37. **Visual simulation.** How does Spark Structured Streaming process incoming data as a micro-batch query over an unbounded table?
38. **Debugging.** Auto Loader is missing new files. Directory listing and file notification are the two discovery modes. Determine which mode this pipeline uses and repair discovery.
39. **Debugging.** A streaming query drops late door events and, after a failure, rereads the whole topic. The query mixes up micro-batches, checkpoints, watermarks, and streaming state. Repair it so events inside the watermark are kept and a restart resumes from the last offset.
40. **Boss battle.** Build a streaming pipeline that processes Kafka door-sensor events, handles late-arriving messages with a watermark, removes duplicates, and recovers from failure by restarting from its checkpoint.

# 🔴 Dimension 9 — Lakeflow and Production Orchestration

**Difficulty:** Advanced  
**Reward:** 3,000 XP for the dimension (600 XP per mission)

41. **Architecture.** What are Lakeflow Jobs, and how do they orchestrate Databricks workloads? Build a graph of tasks, dependencies, a schedule, and parameters.
42. **Multiple choice.** What does a Lakeflow pipeline add on top of Apache Spark Declarative Pipelines? Lakeflow pipelines are the Databricks product. Spark Declarative Pipelines are the open-source Spark framework.
43. **Debugging.** How do task dependencies, parameters, scheduling, retries, and failure notifications work? A job is rerunning successful upstream tasks and paging the wrong channel. Repair the dependency graph, the retry policy, and the notification target.
44. **Coding.** What is an idempotent pipeline, and how do you implement incremental processing (an Auto Loader checkpoint or Change Data Feed) and a historical backfill without duplicating rows?
45. **Boss battle.** Design a production Lakeflow Job with eight dependent tasks. Task five fails. Recover the workflow without rerunning tasks that already succeeded, and without writing duplicate rows.

# 🔴 Dimension 10 — Spark Performance Optimization

**Difficulty:** Expert  
**Reward:** 5,000 XP for the dimension (1,000 XP per mission)

46. **Visual simulation.** What is a Spark shuffle, and what is the difference between narrow and wide transformations?
47. **Debugging.** A write produced tens of thousands of tiny files, and a later aggregation ran as a single huge partition. Repair both problems. `repartition(n)` changes the in-memory partition count with a shuffle, `coalesce(n)` lowers that count without a full shuffle, and `write.partitionBy` chooses output directories.
48. **Coding.** How do caching, persistence, broadcast joins, and Adaptive Query Execution improve performance? A large fact table is joined twice to a tiny lookup, then aggregated. Choose what to broadcast, what to persist, and what Adaptive Query Execution should handle so the fact table is shuffled once.
49. **Debugging.** How do you use the Spark UI, execution plans, Photon, and query profiles to find a bottleneck? Decide whether the workload should stay on an all-purpose cluster or move to a job cluster or serverless.
50. **Final boss.** A production pipeline processing 10 TB of data takes six hours, loses executors, shows severe data skew, and exceeds its compute budget. Diagnose and optimize the pipeline. Use the Spark UI, file layout (including Liquid Clustering), join strategy, and compute choice. The optimized result must match the original totals.

---

# Game Mechanics

Each mission uses one of the six challenge types below. The type is marked on the mission.

| Challenge type | Questions | Gameplay |
|---|---:|---|
| Multiple choice | 1, 2, 3, 8, 12, 21, 22, 27, 36, 42 | Select the correct answer |
| Visual simulation | 6, 7, 9, 11, 14, 23, 37, 46 | Interact with Spark architecture |
| Coding challenges | 13, 16, 17, 18, 19, 24, 28, 32, 44, 48 | Write PySpark, Scala, or SQL |
| Debugging | 33, 34, 38, 39, 43, 47, 49 | Diagnose and repair broken pipelines |
| Architecture building | 4, 26, 29, 31, 41 | Drag and connect components |
| Boss battles | 5, 10, 15, 20, 25, 30, 35, 40, 45, 50 | Complete real-world scenarios |
| **Total** | **50** | |

Coding missions use PySpark or SQL. Datasets stay in mission 12 as a Scala/Java concept, because PySpark has no Dataset API.

# Player Ranking System

A rank updates when a dimension is cleared. Five completed missions leave the Intern rank. The Architect rank covers the performance dimension. The final boss awards Master of the Lakehouse.

| Missions completed | Rank |
|---|---|
| 0–4 | Data Engineering Intern |
| 5–9 | Junior Data Engineer |
| 10–14 | Associate Data Engineer |
| 15–19 | Data Engineer I |
| 20–24 | Data Engineer II |
| 25–29 | Senior Data Engineer |
| 30–34 | Lead Data Engineer |
| 35–39 | Staff Data Engineer |
| 40–44 | Principal Data Engineer |
| 45–49 | Databricks Architect |
| 50 | Master of the Lakehouse |

# AI Mentor System

Every mission includes five learning options:

- **Teach Me** — Explain the concept from scratch.
- **Visualize It** — Show an interactive representation.
- **Give Me a Hint** — Provide guidance without revealing the answer.
- **Show Real-World Example** — Demonstrate enterprise usage.
- **Test Me Again** — Serve the prewritten alternate prompt for the same concept. Alternates are stored with the mission. The mentor does not send the learner's question to a server.

Each mission has two mastery levels, and production missions have a third:

- 🥉 **Bronze:** Understand the concept. Every mission.
- 🥈 **Silver:** Complete that mission's challenge type. Every mission.
- 🥇 **Gold:** Solve a second, production-level variant independently. Coding, debugging, architecture, and boss missions only (32 missions).

Multiple choice and visual simulation stop at Silver. That is 50 Bronze, 50 Silver, and 32 Gold challenges: **132** in total.
