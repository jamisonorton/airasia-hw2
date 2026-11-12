import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function seedAuth() {
  // Import after environment variables are loaded
  const { auth } = await import("../auth");

  const users = [
    {
      name: "John Doe",
      email: "john@example.com",
      password: "TestPassword123!",
    },
    {
      name: "Jane Smith",
      email: "jane@example.com",
      password: "TestPassword123!",
    },
    {
      name: "Alice Johnson",
      email: "alice@example.com",
      password: "TestPassword123!",
    },
  ];

  for (const user of users) {
    try {
      const result = await auth.api.signUpEmail({
        body: {
          name: user.name,
          email: user.email,
          password: user.password,
        },
      });

      console.log(`Created user: ${result.user.email}`);
    } catch (error) {
      console.error(`Failed to create ${user.email}:`, error);
    }
  }
}

seedAuth().catch(console.error);