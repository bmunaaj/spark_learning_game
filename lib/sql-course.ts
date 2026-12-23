import type { DataTable } from "./notebook"
import type { SqlMode } from "./sql-engine"

export interface SqlChapter {
  name: string
  topic: string
  intro: string
}

export type SqlTask =
  | { kind: "Quiz"; options: string[]; correct: number }
  | {
      kind: "SQL"
      mode: SqlMode
      setup: string
      answer: string
      starter?: string
      check?: string
      ordered?: boolean
      statements?: number
      probes?: string[]
      valid?: string[]
      expect?: string
      preview?: { name: string; table: DataTable }[]
    }

export interface SqlLesson {
  name: string
  chapter: number
  teaches: string
  brief: string
  hint: string
  steps: string
  task: SqlTask
}

export const sqlMoon = {
  name: "Query Moon",
  short: "Query Moon",
  topic: "SQL refresher",
  intro:
    "A small moon beside SQL Civilization. Refresh tables, constraints, CRUD, queries, and joins without leaving the campaign map.",
}

export const sqlChapters: SqlChapter[] = [
  {
    name: "Introduction",
    topic: "What SQL is",
    intro: "Meet Query Moon and read your first table.",
  },
  {
    name: "Tables",
    topic: "Creating tables",
    intro: "Choose types, create a table, and inspect its schema.",
  },
  {
    name: "Constraints",
    topic: "Keeping data honest",
    intro: "Use keys and checks so bad rows never land.",
  },
  {
    name: "CRUD",
    topic: "Changing rows",
    intro: "Insert, update, and delete records in a live table.",
  },
  {
    name: "Basic Queries",
    topic: "Filtering rows",
    intro: "Keep only the rows that match a condition.",
  },
  {
    name: "Structuring",
    topic: "Ordering results",
    intro: "Sort, page, and rename the columns you return.",
  },
  {
    name: "Aggregations",
    topic: "Summaries",
    intro: "Count, total, and group rows into reports.",
  },
  {
    name: "Subqueries",
    topic: "Nested queries",
    intro: "Use one query as the input to another.",
  },
  {
    name: "Normalization",
    topic: "Table design",
    intro: "Split repeating facts so each table has one job.",
  },
  {
    name: "Joins",
    topic: "Combining tables",
    intro: "Match rows across related tables.",
  },
  {
    name: "Performance",
    topic: "Indexes and plans",
    intro: "Add an index and read how SQLite finds the rows.",
  },
]

function quiz(
  chapter: number,
  name: string,
  teaches: string,
  brief: string,
  hint: string,
  steps: string,
  options: string[],
  correct: number,
): SqlLesson {
  return {
    name,
    chapter,
    teaches,
    brief,
    hint,
    steps,
    task: { kind: "Quiz", options, correct },
  }
}

function sql(
  chapter: number,
  name: string,
  teaches: string,
  brief: string,
  hint: string,
  steps: string,
  task: Extract<SqlTask, { kind: "SQL" }>,
): SqlLesson {
  return { name, chapter, teaches, brief, hint, steps, task }
}

const crewPreview = {
  name: "crew",
  table: {
    columns: ["id", "name", "species", "credits", "world"],
    values: [
      [1, "Pip", "Blob", 80, "Xenon"],
      [2, "Hex", "Volt", 120, "Query Moon"],
      [3, "Zing", "Blob", 70, "Xenon"],
      [4, "Oo", null, 50, "Orion"],
      [5, "Fae", "Volt", 90, "Query Moon"],
    ],
  } satisfies DataTable,
}

const crewSetup = `
CREATE TABLE crew (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  species TEXT,
  credits INTEGER NOT NULL,
  world TEXT NOT NULL
);
INSERT INTO crew VALUES
  (1, 'Pip', 'Blob', 80, 'Xenon'),
  (2, 'Hex', 'Volt', 120, 'Query Moon'),
  (3, 'Zing', 'Blob', 70, 'Xenon'),
  (4, 'Oo', NULL, 50, 'Orion'),
  (5, 'Fae', 'Volt', 90, 'Query Moon');
`

export const sqlLessons: SqlLesson[] = [
  quiz(
    0,
    "The Language of Tables",
    "This lesson teaches what SQL is for. SQL is the language you use to define tables, change rows, and ask a relational database questions.",
    "Query Moon stores the IDA archives in tables. What is SQL?",
    "SQL is Structured Query Language. You write statements; the database stores and returns rows.",
    "Choose the definition that matches how Query Moon stores its archives.",
    [
      "A spreadsheet file format for charts",
      "A language for defining, changing, and querying relational tables",
      "A Python library that replaces databases",
    ],
    1,
  ),
  quiz(
    0,
    "Rows Meet Columns",
    "This lesson teaches the shape of a relational table. Each row is one record, and each column is one named field on that record.",
    "Pip opened the crew table. Which description matches a relational table?",
    "A table is a named set of rows. Columns give every row the same fields.",
    "Pick the answer that describes rows and columns.",
    [
      "A pile of unlabelled documents",
      "Rows as records and columns as named fields",
      "One giant string of JSON with no schema",
    ],
    1,
  ),
  sql(
    0,
    "First Light on the Archive",
    "This lesson teaches `SELECT`. `SELECT * FROM archives` returns every column and every row from the archives table.",
    "The moon’s first beacon is a table named archives. Return every column and row.",
    "SELECT * means every column. FROM names the table.",
    "Replace ___ with archives, then run the cell.",
    {
      kind: "SQL",
      mode: "query",
      setup: `
        CREATE TABLE archives (id INTEGER, title TEXT, status TEXT);
        INSERT INTO archives VALUES
          (1, 'Beacon log', 'open'),
          (2, 'Dock roster', 'open'),
          (3, 'Null memo', 'sealed');
      `,
      answer: "SELECT * FROM archives",
      starter: "SELECT * FROM ___;",
      preview: [
        {
          name: "archives",
          table: {
            columns: ["id", "title", "status"],
            values: [
              [1, "Beacon log", "open"],
              [2, "Dock roster", "open"],
              [3, "Null memo", "sealed"],
            ],
          },
        },
      ],
    },
  ),

  quiz(
    1,
    "Picking a Type",
    "This lesson teaches SQLite types used on Query Moon. `INTEGER` stores whole numbers, `TEXT` stores strings, and `REAL` stores decimals.",
    "A moon radius can be 12.5. Which type should that column use?",
    "REAL stores decimal values. INTEGER would drop the fraction.",
    "Choose the type that can store 12.5.",
    ["TEXT", "INTEGER", "REAL"],
    2,
  ),
  sql(
    1,
    "Raise a New Table",
    "This lesson teaches `CREATE TABLE`. You name the table, then list each column with its type.",
    "The cartographers need a moons table with id, name, and radius. Create it.",
    "CREATE TABLE moons (id INTEGER, name TEXT, radius REAL);",
    "Write one CREATE TABLE statement for moons with id INTEGER, name TEXT, and radius REAL.",
    {
      kind: "SQL",
      mode: "schema",
      setup: "",
      answer: "CREATE TABLE moons (id INTEGER, name TEXT, radius REAL)",
      starter: "CREATE TABLE moons (\n  ___\n);",
      check: "SELECT name, type FROM pragma_table_info('moons') ORDER BY cid",
      ordered: true,
      preview: [],
    },
  ),
  sql(
    1,
    "Read the Schema",
    "This lesson teaches how to inspect a table. `pragma_table_info('moons')` lists each column’s name, type, and key flags.",
    "The moons table already exists. Return each column name and type, in table order.",
    "SELECT name, type FROM pragma_table_info('moons') ORDER BY cid;",
    "Query pragma_table_info for moons. Return name and type, ordered by cid.",
    {
      kind: "SQL",
      mode: "query",
      setup: "CREATE TABLE moons (id INTEGER, name TEXT, radius REAL);",
      answer: "SELECT name, type FROM pragma_table_info('moons') ORDER BY cid",
      ordered: true,
      starter:
        "SELECT name, type\nFROM pragma_table_info('___')\nORDER BY cid;",
      preview: [
        {
          name: "moons",
          table: { columns: ["id", "name", "radius"], values: [] },
        },
      ],
    },
  ),

  sql(
    2,
    "Keys That Cannot Vanish",
    "This lesson teaches `PRIMARY KEY` and `NOT NULL`. The primary key uniquely identifies a row, and `NOT NULL` rejects missing names.",
    "Create crew so every member has a unique id and a required name.",
    "id INTEGER PRIMARY KEY, name TEXT NOT NULL",
    "Create crew with id INTEGER PRIMARY KEY and name TEXT NOT NULL.",
    {
      kind: "SQL",
      mode: "constraint",
      setup: "",
      answer: "CREATE TABLE crew (id INTEGER PRIMARY KEY, name TEXT NOT NULL)",
      starter: "CREATE TABLE crew (\n  id INTEGER,\n  name TEXT\n);",
      probes: [
        "INSERT INTO crew (id, name) VALUES (1, NULL)",
        "INSERT INTO crew (id, name) VALUES (1, 'Pip'); INSERT INTO crew (id, name) VALUES (1, 'Hex')",
      ],
      valid: ["INSERT INTO crew (id, name) VALUES (1, 'Pip')"],
      check: "SELECT id, name FROM crew ORDER BY id",
      preview: [],
    },
  ),
  sql(
    2,
    "Unique Badges",
    "This lesson teaches `UNIQUE` and `CHECK`. `UNIQUE` blocks duplicate codes, and `CHECK` rejects ranks below 1.",
    "Create badges with a unique code and a rank that must be at least 1.",
    "code TEXT UNIQUE, rank INTEGER CHECK (rank >= 1)",
    "Create badges with UNIQUE code and CHECK (rank >= 1).",
    {
      kind: "SQL",
      mode: "constraint",
      setup: "",
      answer:
        "CREATE TABLE badges (code TEXT UNIQUE, rank INTEGER CHECK (rank >= 1))",
      starter: "CREATE TABLE badges (\n  code TEXT,\n  rank INTEGER\n);",
      probes: [
        "INSERT INTO badges VALUES ('gold', 1); INSERT INTO badges VALUES ('gold', 2)",
        "INSERT INTO badges VALUES ('silver', 0)",
      ],
      valid: ["INSERT INTO badges VALUES ('gold', 1)"],
      check: "SELECT code, rank FROM badges ORDER BY code",
      preview: [],
    },
  ),
  sql(
    2,
    "Crew Belong to Ships",
    "This lesson teaches `FOREIGN KEY`. A crew row may point at a ship only when that ship id already exists.",
    "ships already exists. Create crew with a ship_id that references ships(id).",
    "ship_id INTEGER REFERENCES ships(id)",
    "Create crew with id, name, and ship_id REFERENCES ships(id).",
    {
      kind: "SQL",
      mode: "constraint",
      setup:
        "CREATE TABLE ships (id INTEGER PRIMARY KEY, name TEXT NOT NULL); INSERT INTO ships VALUES (1, 'Kestrel');",
      answer:
        "CREATE TABLE crew (id INTEGER PRIMARY KEY, name TEXT NOT NULL, ship_id INTEGER REFERENCES ships(id))",
      starter:
        "CREATE TABLE crew (\n  id INTEGER PRIMARY KEY,\n  name TEXT NOT NULL,\n  ship_id INTEGER\n);",
      probes: ["INSERT INTO crew VALUES (1, 'Pip', 99)"],
      valid: ["INSERT INTO crew VALUES (1, 'Pip', 1)"],
      check: "SELECT id, name, ship_id FROM crew ORDER BY id",
      preview: [
        {
          name: "ships",
          table: {
            columns: ["id", "name"],
            values: [[1, "Kestrel"]],
          },
        },
      ],
    },
  ),

  sql(
    3,
    "Sign the Visitor Log",
    "This lesson teaches `INSERT`. You name the table and columns, then supply one value for each column.",
    "Add Pip and Hex to visitors. Use ids 1 and 2, and world Query Moon for both.",
    "INSERT INTO visitors (id, name, world) VALUES (1, 'Pip', 'Query Moon'), (2, 'Hex', 'Query Moon');",
    "Insert both visitors with the ids, names, and world from the brief.",
    {
      kind: "SQL",
      mode: "state",
      setup:
        "CREATE TABLE visitors (id INTEGER PRIMARY KEY, name TEXT NOT NULL, world TEXT NOT NULL);",
      answer:
        "INSERT INTO visitors (id, name, world) VALUES (1, 'Pip', 'Query Moon'), (2, 'Hex', 'Query Moon')",
      starter:
        "INSERT INTO visitors (id, name, world)\nVALUES (1, '___', 'Query Moon');",
      check: "SELECT id, name, world FROM visitors ORDER BY id",
      preview: [
        {
          name: "visitors",
          table: { columns: ["id", "name", "world"], values: [] },
        },
      ],
    },
  ),
  sql(
    3,
    "Reopen the Dock",
    "This lesson teaches `UPDATE`. `SET` writes the new value, and `WHERE` chooses which rows change.",
    "Dock roster is still sealed. Set status to open where id is 2.",
    "UPDATE archives SET status = 'open' WHERE id = 2;",
    "Update archives so the row with id 2 has status open.",
    {
      kind: "SQL",
      mode: "state",
      setup: `
        CREATE TABLE archives (id INTEGER PRIMARY KEY, title TEXT, status TEXT);
        INSERT INTO archives VALUES
          (1, 'Beacon log', 'open'),
          (2, 'Dock roster', 'sealed'),
          (3, 'Null memo', 'sealed');
      `,
      answer: "UPDATE archives SET status = 'open' WHERE id = 2",
      starter: "UPDATE archives\nSET status = '___'\nWHERE id = 2;",
      check: "SELECT id, title, status FROM archives ORDER BY id",
      preview: [
        {
          name: "archives",
          table: {
            columns: ["id", "title", "status"],
            values: [
              [1, "Beacon log", "open"],
              [2, "Dock roster", "sealed"],
              [3, "Null memo", "sealed"],
            ],
          },
        },
      ],
    },
  ),
  sql(
    3,
    "Purge Corrupt Logs",
    "This lesson teaches `DELETE`. `WHERE` limits the delete so good rows stay in the table.",
    "Remove every archives row whose status is corrupt.",
    "DELETE FROM archives WHERE status = 'corrupt';",
    "Delete only the corrupt archive rows.",
    {
      kind: "SQL",
      mode: "state",
      setup: `
        CREATE TABLE archives (id INTEGER PRIMARY KEY, title TEXT, status TEXT);
        INSERT INTO archives VALUES
          (1, 'Beacon log', 'open'),
          (2, 'Scrap heap', 'corrupt'),
          (3, 'Dock roster', 'open');
      `,
      answer: "DELETE FROM archives WHERE status = 'corrupt'",
      starter: "DELETE FROM archives\nWHERE status = '___';",
      check: "SELECT id, title, status FROM archives ORDER BY id",
      preview: [
        {
          name: "archives",
          table: {
            columns: ["id", "title", "status"],
            values: [
              [1, "Beacon log", "open"],
              [2, "Scrap heap", "corrupt"],
              [3, "Dock roster", "open"],
            ],
          },
        },
      ],
    },
  ),

  sql(
    4,
    "Xenon Roll Call",
    "This lesson teaches `WHERE`. The condition keeps a row only when the comparison is true.",
    "Return the names of crew stationed on Xenon.",
    "WHERE world = 'Xenon'",
    "Select name from crew where world is Xenon.",
    {
      kind: "SQL",
      mode: "query",
      setup: crewSetup,
      answer: "SELECT name FROM crew WHERE world = 'Xenon'",
      starter: "SELECT name\nFROM crew\nWHERE world = '___';",
      preview: [crewPreview],
    },
  ),
  sql(
    4,
    "Blob or Volt",
    "This lesson teaches `AND`, `OR`, and `LIKE`. Combine conditions when one comparison is not enough, and use `LIKE` for patterns.",
    "Return names of Blob crew on Xenon, plus any name that starts with F.",
    "WHERE (species = 'Blob' AND world = 'Xenon') OR name LIKE 'F%'",
    "Write the WHERE clause with AND, OR, and LIKE as the brief describes.",
    {
      kind: "SQL",
      mode: "query",
      setup: crewSetup,
      answer:
        "SELECT name FROM crew WHERE (species = 'Blob' AND world = 'Xenon') OR name LIKE 'F%'",
      starter: "SELECT name\nFROM crew\nWHERE ___;",
      preview: [crewPreview],
    },
  ),
  sql(
    4,
    "Missing Species",
    "This lesson teaches `NULL` and `DISTINCT`. `IS NULL` finds missing values, and `DISTINCT` drops duplicate results.",
    "First list each known species once. Then, in a later replay, remember `IS NULL` finds Oo.",
    "SELECT DISTINCT species FROM crew WHERE species IS NOT NULL",
    "Return each distinct species that is not NULL.",
    {
      kind: "SQL",
      mode: "query",
      setup: crewSetup,
      answer: "SELECT DISTINCT species FROM crew WHERE species IS NOT NULL",
      starter: "SELECT DISTINCT species\nFROM crew\nWHERE species IS NOT ___;",
      preview: [crewPreview],
    },
  ),

  sql(
    5,
    "Richest First",
    "This lesson teaches `ORDER BY`. `DESC` sorts from high to low, and the result order now matters.",
    "Return crew names from the most credits to the least.",
    "ORDER BY credits DESC",
    "Select name from crew ordered by credits descending.",
    {
      kind: "SQL",
      mode: "query",
      setup: crewSetup,
      answer: "SELECT name FROM crew ORDER BY credits DESC",
      ordered: true,
      starter: "SELECT name\nFROM crew\nORDER BY credits ___;",
      preview: [crewPreview],
    },
  ),
  sql(
    5,
    "Second Page",
    "This lesson teaches `LIMIT` and `OFFSET`. `LIMIT` caps the row count, and `OFFSET` skips rows before the page starts.",
    "Sort crew by id, skip the first row, and return the next two names.",
    "ORDER BY id LIMIT 2 OFFSET 1",
    "Select name from crew ordered by id, limit 2, offset 1.",
    {
      kind: "SQL",
      mode: "query",
      setup: crewSetup,
      answer: "SELECT name FROM crew ORDER BY id LIMIT 2 OFFSET 1",
      ordered: true,
      starter: "SELECT name\nFROM crew\nORDER BY id\nLIMIT ___ OFFSET ___;",
      preview: [crewPreview],
    },
  ),
  sql(
    5,
    "Call Them Pilots",
    "This lesson teaches column aliases. `AS` renames a result column without changing the table.",
    "Return crew names in id order, and name the result column pilot.",
    "SELECT name AS pilot",
    "Select name as pilot from crew ordered by id.",
    {
      kind: "SQL",
      mode: "query",
      setup: crewSetup,
      answer: "SELECT name AS pilot FROM crew ORDER BY id",
      ordered: true,
      starter: "SELECT name AS ___\nFROM crew\nORDER BY id;",
      preview: [crewPreview],
    },
  ),

  sql(
    6,
    "Head Count",
    "This lesson teaches aggregate functions. `COUNT`, `SUM`, and `AVG` collapse many rows into one summary row.",
    "Return the crew count, the total credits, and the average credits.",
    "SELECT COUNT(*), SUM(credits), AVG(credits) FROM crew",
    "Select COUNT(*), SUM(credits), and AVG(credits) from crew.",
    {
      kind: "SQL",
      mode: "query",
      setup: crewSetup,
      answer: "SELECT COUNT(*), SUM(credits), AVG(credits) FROM crew",
      starter: "SELECT COUNT(*), SUM(___), AVG(___)\nFROM crew;",
      preview: [crewPreview],
    },
  ),
  sql(
    6,
    "Species Census",
    "This lesson teaches `GROUP BY`. Each distinct species becomes one group, and `COUNT(*)` sizes that group.",
    "Return each species and how many crew belong to it. Keep NULL as its own group.",
    "GROUP BY species",
    "Select species and COUNT(*) from crew grouped by species.",
    {
      kind: "SQL",
      mode: "query",
      setup: crewSetup,
      answer: "SELECT species, COUNT(*) FROM crew GROUP BY species",
      starter: "SELECT species, COUNT(*)\nFROM crew\nGROUP BY ___;",
      preview: [crewPreview],
    },
  ),
  sql(
    6,
    "Crowded Species",
    "This lesson teaches `HAVING`. `WHERE` filters rows before grouping, and `HAVING` filters groups after the aggregate.",
    "Return species that have more than one crew member, with the count.",
    "HAVING COUNT(*) > 1",
    "Group crew by species and keep groups with COUNT(*) greater than 1.",
    {
      kind: "SQL",
      mode: "query",
      setup: crewSetup,
      answer:
        "SELECT species, COUNT(*) FROM crew GROUP BY species HAVING COUNT(*) > 1",
      starter:
        "SELECT species, COUNT(*)\nFROM crew\nGROUP BY species\nHAVING COUNT(*) > ___;",
      preview: [crewPreview],
    },
  ),

  sql(
    7,
    "Above Average Pay",
    "This lesson teaches a subquery in `WHERE`. The inner query returns one value, and the outer query compares each row to it.",
    "Return names of crew whose credits are above the crew average.",
    "WHERE credits > (SELECT AVG(credits) FROM crew)",
    "Select name from crew where credits are greater than the average credits.",
    {
      kind: "SQL",
      mode: "query",
      setup: crewSetup,
      answer:
        "SELECT name FROM crew WHERE credits > (SELECT AVG(credits) FROM crew)",
      starter:
        "SELECT name\nFROM crew\nWHERE credits > (SELECT AVG(___) FROM crew);",
      preview: [crewPreview],
    },
  ),
  sql(
    7,
    "Groups as a Table",
    "This lesson teaches a subquery in `FROM`. The inner query builds a temporary result, and the outer query reads it like a table.",
    "Build species counts in a subquery, then return species with more than one member.",
    "FROM (SELECT species, COUNT(*) AS n FROM crew GROUP BY species) WHERE n > 1",
    "Select species from a grouped subquery where n is greater than 1.",
    {
      kind: "SQL",
      mode: "query",
      setup: crewSetup,
      answer:
        "SELECT species FROM (SELECT species, COUNT(*) AS n FROM crew GROUP BY species) WHERE n > 1",
      starter:
        "SELECT species\nFROM (\n  SELECT species, COUNT(*) AS n\n  FROM crew\n  GROUP BY species\n)\nWHERE n > ___;",
      preview: [crewPreview],
    },
  ),
  sql(
    7,
    "Ships in Sector A",
    "This lesson teaches a nested filter. The inner query finds matching ship ids, and `IN` keeps crew on those ships.",
    "Return crew names whose ship is in sector A.",
    "WHERE ship_id IN (SELECT id FROM ships WHERE sector = 'A')",
    "Select crew.name where ship_id is in the sector A ships subquery.",
    {
      kind: "SQL",
      mode: "query",
      setup: `
        CREATE TABLE ships (id INTEGER PRIMARY KEY, name TEXT, sector TEXT);
        INSERT INTO ships VALUES (1, 'Kestrel', 'A'), (2, 'Nova', 'B');
        CREATE TABLE crew (id INTEGER PRIMARY KEY, name TEXT, ship_id INTEGER);
        INSERT INTO crew VALUES (1, 'Pip', 1), (2, 'Hex', 2), (3, 'Zing', 1);
      `,
      answer:
        "SELECT name FROM crew WHERE ship_id IN (SELECT id FROM ships WHERE sector = 'A')",
      starter:
        "SELECT name\nFROM crew\nWHERE ship_id IN (\n  SELECT id FROM ships WHERE sector = '___'\n);",
      preview: [
        {
          name: "ships",
          table: {
            columns: ["id", "name", "sector"],
            values: [
              [1, "Kestrel", "A"],
              [2, "Nova", "B"],
            ],
          },
        },
        {
          name: "crew",
          table: {
            columns: ["id", "name", "ship_id"],
            values: [
              [1, "Pip", 1],
              [2, "Hex", 2],
              [3, "Zing", 1],
            ],
          },
        },
      ],
    },
  ),

  quiz(
    8,
    "Why Split Tables",
    "This lesson teaches why normalization exists. Repeating a ship name on every flight makes updates easy to miss and facts easy to contradict.",
    "Pip’s ship is written on every flight row. What problem does that create?",
    "If the ship is renamed, every repeated copy must change. One missed row leaves two truths.",
    "Choose the reason to split repeating ship names into their own table.",
    [
      "SQL cannot store text twice",
      "Repeated facts can drift out of date and contradict each other",
      "Joins are required before any SELECT",
    ],
    1,
  ),
  quiz(
    8,
    "Normal Forms on One Screen",
    "This lesson teaches 1NF, 2NF, and 3NF at refresher depth. 1NF wants atomic values, 2NF wants every non-key fact to depend on the whole key, and 3NF wants facts to depend on the key rather than another non-key column.",
    "A flights table uses flight_id as the key, but stores pilot_name and pilot_ship. Which form is broken?",
    "pilot_ship depends on the pilot, not on flight_id. That is a 3NF problem.",
    "Pick the normal form that fails when pilot_ship depends on pilot_name.",
    ["1NF", "2NF", "3NF"],
    2,
  ),
  sql(
    8,
    "Split the Logbook",
    "This lesson teaches a simple normalization. Put each pilot once in pilots, and put each flight in flights with a pilot name.",
    "logbook repeats ship on every row. Create pilots and flights, then copy the distinct facts across.",
    "One INSERT per table after both CREATE TABLE statements.",
    "Create pilots(name, ship) and flights(id, pilot, destination). Insert the distinct pilots and every flight. Use 4 statements.",
    {
      kind: "SQL",
      mode: "state",
      setup: `
        CREATE TABLE logbook (
          flight_id INTEGER,
          pilot TEXT,
          ship TEXT,
          destination TEXT
        );
        INSERT INTO logbook VALUES
          (1, 'Pip', 'Kestrel', 'Xenon'),
          (2, 'Pip', 'Kestrel', 'Orion'),
          (3, 'Hex', 'Nova', 'Xenon');
      `,
      answer: `
        CREATE TABLE pilots (name TEXT PRIMARY KEY, ship TEXT NOT NULL);
        CREATE TABLE flights (id INTEGER PRIMARY KEY, pilot TEXT NOT NULL, destination TEXT NOT NULL);
        INSERT INTO pilots VALUES ('Pip', 'Kestrel'), ('Hex', 'Nova');
        INSERT INTO flights VALUES (1, 'Pip', 'Xenon'), (2, 'Pip', 'Orion'), (3, 'Hex', 'Xenon');
      `,
      statements: 4,
      starter:
        "CREATE TABLE pilots (\n  name TEXT PRIMARY KEY,\n  ship TEXT NOT NULL\n);\nCREATE TABLE flights (\n  id INTEGER PRIMARY KEY,\n  pilot TEXT NOT NULL,\n  destination TEXT NOT NULL\n);\nINSERT INTO pilots VALUES ___;\nINSERT INTO flights VALUES ___;",
      check: `
        SELECT 'flight' AS kind, CAST(id AS TEXT) AS a, pilot AS b, destination AS c FROM flights
        UNION ALL
        SELECT 'pilot', name, ship, NULL FROM pilots
        ORDER BY kind, a
      `,
      preview: [
        {
          name: "logbook",
          table: {
            columns: ["flight_id", "pilot", "ship", "destination"],
            values: [
              [1, "Pip", "Kestrel", "Xenon"],
              [2, "Pip", "Kestrel", "Orion"],
              [3, "Hex", "Nova", "Xenon"],
            ],
          },
        },
      ],
    },
  ),

  sql(
    9,
    "Matching Flights",
    "This lesson teaches `INNER JOIN`. A result row appears only when the join condition matches on both tables.",
    "Return each pilot name with the destination of their flights.",
    "JOIN flights ON pilots.name = flights.pilot",
    "Select pilots.name and flights.destination with an inner join on pilot name.",
    {
      kind: "SQL",
      mode: "query",
      setup: `
        CREATE TABLE pilots (name TEXT PRIMARY KEY, ship TEXT);
        INSERT INTO pilots VALUES ('Pip', 'Kestrel'), ('Hex', 'Nova'), ('Oo', 'Drift');
        CREATE TABLE flights (id INTEGER PRIMARY KEY, pilot TEXT, destination TEXT);
        INSERT INTO flights VALUES (1, 'Pip', 'Xenon'), (2, 'Pip', 'Orion'), (3, 'Hex', 'Xenon');
      `,
      answer:
        "SELECT pilots.name, flights.destination FROM pilots JOIN flights ON pilots.name = flights.pilot",
      starter:
        "SELECT pilots.name, flights.destination\nFROM pilots\nJOIN flights ON pilots.name = ___;",
      preview: [
        {
          name: "pilots",
          table: {
            columns: ["name", "ship"],
            values: [
              ["Pip", "Kestrel"],
              ["Hex", "Nova"],
              ["Oo", "Drift"],
            ],
          },
        },
        {
          name: "flights",
          table: {
            columns: ["id", "pilot", "destination"],
            values: [
              [1, "Pip", "Xenon"],
              [2, "Pip", "Orion"],
              [3, "Hex", "Xenon"],
            ],
          },
        },
      ],
    },
  ),
  sql(
    9,
    "Ships With Empty Docks",
    "This lesson teaches `LEFT JOIN`. Every ship stays in the result, even when no crew row matches.",
    "Return every ship name and its crew count, including ships with zero crew.",
    "LEFT JOIN crew ON ships.id = crew.ship_id, then COUNT(crew.id)",
    "Left join crew to ships, group by ship, and count crew.id.",
    {
      kind: "SQL",
      mode: "query",
      setup: `
        CREATE TABLE ships (id INTEGER PRIMARY KEY, name TEXT);
        INSERT INTO ships VALUES (1, 'Kestrel'), (2, 'Nova'), (3, 'Drift');
        CREATE TABLE crew (id INTEGER PRIMARY KEY, name TEXT, ship_id INTEGER);
        INSERT INTO crew VALUES (1, 'Pip', 1), (2, 'Zing', 1), (3, 'Hex', 2);
      `,
      answer:
        "SELECT ships.name, COUNT(crew.id) FROM ships LEFT JOIN crew ON ships.id = crew.ship_id GROUP BY ships.id, ships.name",
      starter:
        "SELECT ships.name, COUNT(crew.id)\nFROM ships\nLEFT JOIN crew ON ships.id = crew.ship_id\nGROUP BY ships.id, ships.name;",
      preview: [
        {
          name: "ships",
          table: {
            columns: ["id", "name"],
            values: [
              [1, "Kestrel"],
              [2, "Nova"],
              [3, "Drift"],
            ],
          },
        },
        {
          name: "crew",
          table: {
            columns: ["id", "name", "ship_id"],
            values: [
              [1, "Pip", 1],
              [2, "Zing", 1],
              [3, "Hex", 2],
            ],
          },
        },
      ],
    },
  ),
  sql(
    9,
    "Three-Table Briefing",
    "This lesson teaches a multi-table join. Match crew to ships, then ships to missions, so one result can show all three names.",
    "Return crew name, ship name, and mission title for every assigned mission.",
    "Join crew to ships on ship_id, then ships to missions on ship_id.",
    "Join crew, ships, and missions. Return crew.name, ships.name, and missions.title.",
    {
      kind: "SQL",
      mode: "query",
      setup: `
        CREATE TABLE ships (id INTEGER PRIMARY KEY, name TEXT);
        INSERT INTO ships VALUES (1, 'Kestrel'), (2, 'Nova');
        CREATE TABLE crew (id INTEGER PRIMARY KEY, name TEXT, ship_id INTEGER);
        INSERT INTO crew VALUES (1, 'Pip', 1), (2, 'Hex', 2);
        CREATE TABLE missions (id INTEGER PRIMARY KEY, ship_id INTEGER, title TEXT);
        INSERT INTO missions VALUES (1, 1, 'Beacon'), (2, 2, 'Relay');
      `,
      answer:
        "SELECT crew.name, ships.name, missions.title FROM crew JOIN ships ON crew.ship_id = ships.id JOIN missions ON ships.id = missions.ship_id",
      starter:
        "SELECT crew.name, ships.name, missions.title\nFROM crew\nJOIN ships ON crew.ship_id = ships.id\nJOIN missions ON ships.id = missions.___;",
      preview: [
        {
          name: "crew",
          table: {
            columns: ["id", "name", "ship_id"],
            values: [
              [1, "Pip", 1],
              [2, "Hex", 2],
            ],
          },
        },
        {
          name: "ships",
          table: {
            columns: ["id", "name"],
            values: [
              [1, "Kestrel"],
              [2, "Nova"],
            ],
          },
        },
        {
          name: "missions",
          table: {
            columns: ["id", "ship_id", "title"],
            values: [
              [1, 1, "Beacon"],
              [2, 2, "Relay"],
            ],
          },
        },
      ],
    },
  ),

  sql(
    10,
    "Index the Names",
    "This lesson teaches `CREATE INDEX`. An index on name helps lookups that filter or join on that column.",
    "Create an index named idx_crew_name on crew(name).",
    "CREATE INDEX idx_crew_name ON crew(name);",
    "Write one CREATE INDEX statement for idx_crew_name on crew(name).",
    {
      kind: "SQL",
      mode: "schema",
      setup: crewSetup,
      answer: "CREATE INDEX idx_crew_name ON crew(name)",
      starter: "CREATE INDEX idx_crew_name ON crew(___);",
      check:
        "SELECT name FROM sqlite_master WHERE type = 'index' AND name = 'idx_crew_name'",
      preview: [crewPreview],
    },
  ),
  sql(
    10,
    "Read the Plan",
    "This lesson teaches `EXPLAIN QUERY PLAN`. The detail text shows whether SQLite scans the table or searches an index.",
    "crew already has idx_crew_name. Explain the plan for looking up Pip by name.",
    "EXPLAIN QUERY PLAN SELECT id, name FROM crew WHERE name = 'Pip'",
    "Run EXPLAIN QUERY PLAN for the Pip name lookup.",
    {
      kind: "SQL",
      mode: "query",
      setup: `${crewSetup}\nCREATE INDEX idx_crew_name ON crew(name);`,
      answer: "EXPLAIN QUERY PLAN SELECT id, name FROM crew WHERE name = 'Pip'",
      ordered: true,
      starter:
        "EXPLAIN QUERY PLAN\nSELECT id, name FROM crew WHERE name = '___';",
      preview: [crewPreview],
    },
  ),
  sql(
    10,
    "Index the Lookup You Run",
    "This lesson teaches choosing an index. Index the column in the WHERE clause you actually filter, not a nearby column.",
    "The lookup filters crew by name. Create idx_crew_name so the plan can use it.",
    "CREATE INDEX idx_crew_name ON crew(name);",
    "Create idx_crew_name on crew(name) so the name lookup can use that index.",
    {
      kind: "SQL",
      mode: "plan",
      setup: crewSetup,
      answer: "CREATE INDEX idx_crew_name ON crew(name)",
      starter: "CREATE INDEX idx_crew_name ON crew(___);",
      check: "SELECT id FROM crew WHERE name = 'Pip'",
      expect: "idx_crew_name",
      preview: [crewPreview],
    },
  ),
]

export const sqlLessonCount = sqlLessons.length

export function chapterLessons(chapter: number) {
  return sqlLessons
    .map((lesson, index) => ({ lesson, index }))
    .filter(({ lesson }) => lesson.chapter === chapter)
}
