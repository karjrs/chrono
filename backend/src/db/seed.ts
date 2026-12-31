import { seedEntries } from "./fixtures.js";
import { db } from "./index.js";
import { entriesTable } from "./schema.js";

await db.insert(entriesTable).values(seedEntries);
console.log(`Seeded ${seedEntries.length} entries`);
await db.$client.end();
