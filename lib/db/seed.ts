import { loadEnvConfig } from "@next/env";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { usersTable } from "./schema";

loadEnvConfig(process.cwd());

async function seed() {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured");
  }

  const pool = new Pool({
    connectionString: databaseUrl,
  });

  const db = drizzle({ client: pool });

  try {
    const users = [
      {
        name: "John Doe",
        age: 25,
        email: "john@example.com",
      },
      {
        name: "Jane Smith",
        age: 30,
        email: "jane@example.com",
      },
      {
        name: "Alice Johnson",
        age: 22,
        email: "alice@example.com",
      },
      {
        name: "Bob Wilson",
        age: 35,
        email: "bob@example.com",
      },
      {
        name: "Sarah Davis",
        age: 28,
        email: "sarah@example.com",
      },
    ];

    await db
      .insert(usersTable)
      .values(users)
      .onConflictDoNothing({
        target: usersTable.email,
      });

    console.log("Database seeded successfully!");
  } finally {
    await pool.end();
  }
}

seed().catch((error) => {
  console.error("Database seeding failed:", error);
  process.exitCode = 1;
});
