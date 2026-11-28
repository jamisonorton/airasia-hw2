import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

async function seedAuth() {
  // Import after environment variables are loaded.
  const [{ auth }, { db }, schema, { eq }] = await Promise.all([
    import("../auth"),
    import("./index"),
    import("./auth-schema"),
    import("drizzle-orm"),
  ]);

  const { user, rewards_account, giftcard } = schema;

  const users = [
    {
      name: "Brian Smith",
      email: "bsmith@example.com",
      username: "bsmith",
      password: "TestPassword123!",
      role: "admin",
      accountType: "Admin",
      points: 0,
    },
    {
      name: "Patricia Jones",
      email: "pjones@example.com",
      username: "pjones",
      password: "TestPassword123!",
      role: "customer",
      accountType: "Standard",
      points: 12000,
    },
    {
      name: "John Doe",
      email: "john@example.com",
      password: "TestPassword123!",
      role: "user",
      accountType: "Standard",
      points: 12000,
    },
    {
      name: "Jane Smith",
      email: "jane@example.com",
      password: "TestPassword123!",
      role: "user",
      accountType: "Premium",
      points: 25000,
    },
    {
      name: "Alice Johnson",
      email: "alice@example.com",
      password: "TestPassword123!",
      role: "user",
      accountType: "Family",
      points: 8000,
    },
    {
      name: "Michael Chen",
      email: "michael@example.com",
      password: "TestPassword123!",
      role: "user",
      accountType: "Business",
      points: 50000,
    },
    {
      name: "Priya Nair",
      email: "priya@example.com",
      password: "TestPassword123!",
      role: "user",
      accountType: "Standard",
      points: 18000,
    },
  ];

  const giftCards = [
    {
      cardName: "AirAsia E-Gift Card $25",
      cardType: "Electronic",
      cardValue: 25.0,
      points: 2500,
    },
    {
      cardName: "AirAsia E-Gift Card $50",
      cardType: "Electronic",
      cardValue: 50.0,
      points: 5000,
    },
    {
      cardName: "AirAsia E-Gift Card $100",
      cardType: "Electronic",
      cardValue: 100.0,
      points: 10000,
    },
    {
      cardName: "Coffee House $10",
      cardType: "Electronic",
      cardValue: 10.0,
      points: 1000,
    },
    {
      cardName: "Coffee House $25",
      cardType: "Electronic",
      cardValue: 25.0,
      points: 2500,
    },
    {
      cardName: "Fresh Market $25",
      cardType: "Electronic",
      cardValue: 25.0,
      points: 2500,
    },
    {
      cardName: "Fresh Market $50",
      cardType: "Physical",
      cardValue: 50.0,
      points: 5000,
    },
    {
      cardName: "City Dining $25",
      cardType: "Electronic",
      cardValue: 25.0,
      points: 2500,
    },
    {
      cardName: "City Dining $50",
      cardType: "Physical",
      cardValue: 50.0,
      points: 5000,
    },
    {
      cardName: "Ride Share $10",
      cardType: "Electronic",
      cardValue: 10.0,
      points: 1000,
    },
    {
      cardName: "Ride Share $25",
      cardType: "Electronic",
      cardValue: 25.0,
      points: 2500,
    },
    {
      cardName: "Bookstore $15",
      cardType: "Electronic",
      cardValue: 15.0,
      points: 1500,
    },
    {
      cardName: "Bookstore $30",
      cardType: "Physical",
      cardValue: 30.0,
      points: 3000,
    },
    {
      cardName: "Movie Tickets $20",
      cardType: "Electronic",
      cardValue: 20.0,
      points: 2000,
    },
    {
      cardName: "Movie Tickets $40",
      cardType: "Physical",
      cardValue: 40.0,
      points: 4000,
    },
    {
      cardName: "Music Store $10",
      cardType: "Electronic",
      cardValue: 10.0,
      points: 1000,
    },
    {
      cardName: "Music Store $25",
      cardType: "Electronic",
      cardValue: 25.0,
      points: 2500,
    },
    {
      cardName: "Electronics Shop $50",
      cardType: "Electronic",
      cardValue: 50.0,
      points: 5000,
    },
    {
      cardName: "Fashion Store $25",
      cardType: "Physical",
      cardValue: 25.0,
      points: 2500,
    },
    {
      cardName: "Travel Essentials $20",
      cardType: "Physical",
      cardValue: 20.0,
      points: 2000,
    },
  ];

  for (const seed of users) {
    let [authUser] = await db
      .select({ id: user.id })
      .from(user)
      .where(eq(user.email, seed.email))
      .limit(1);

    if (!authUser) {
      await auth.api.signUpEmail({
        body: {
          name: seed.name,
          email: seed.email,
          password: seed.password,
          ...("username" in seed ? { username: seed.username } : {}),
        },
      });

      [authUser] = await db
        .select({ id: user.id })
        .from(user)
        .where(eq(user.email, seed.email))
        .limit(1);
    }

    if (!authUser) {
      throw new Error(`Could not find or create ${seed.email}`);
    }

    await db
      .update(user)
      .set({
        role: seed.role,
        ...("username" in seed
          ? { username: seed.username, displayUsername: seed.username }
          : {}),
      })
      .where(eq(user.id, authUser.id));

    const [existingRewardsAccount] = await db
      .select({ accountId: rewards_account.accountId })
      .from(rewards_account)
      .where(eq(rewards_account.userId, authUser.id))
      .limit(1);

    if (!existingRewardsAccount) {
      await db.insert(rewards_account).values({
        userId: authUser.id,
        accountType: seed.accountType,
        points: seed.points,
      });
    }
  }

  const existingCards = await db
    .select({ cardName: giftcard.cardName })
    .from(giftcard);

  const existingNames = new Set(existingCards.map((card) => card.cardName));
  const cardsToInsert = giftCards.filter(
    (card) => !existingNames.has(card.cardName),
  );

  if (cardsToInsert.length > 0) {
    await db.insert(giftcard).values(cardsToInsert);
  }

  console.log(`Seeded ${users.length} users/rewards accounts.`);
  console.log(`Added ${cardsToInsert.length} gift cards.`);
}

seedAuth().catch((error) => {
  console.error("Seeding failed:", error);
  process.exitCode = 1;
});
