# AirAsia Rewards Gift Card Management

This project implements the Gift Card Management portion of the AirAsia Rewards redemption system. Users can sign in, browse gift cards, view card details, and add, update, or delete gift cards. Gift Card data is stored in Neon PostgreSQL and accessed with Drizzle ORM. Authentication is provided by Better Auth.

The assignment describes a PHP and SQLite implementation. This project uses Next.js, Neon PostgreSQL, Better Auth, and Drizzle instead; the routes and database tables below document the equivalent workflows in this implementation.

## Live site

[Open the AirAsia Rewards application](https://airasia-hw2.vercel.app/)

## Run locally

Requirements: Node.js and npm, plus a Neon PostgreSQL database.

1. Install the dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local` in the project root and provide the database URL and Better Auth settings:

   ```env
   DATABASE_URL=your-neon-postgresql-connection-string
   BETTER_AUTH_SECRET=your-long-random-secret
   BETTER_AUTH_URL=http://localhost:3000
   ```

   Keep `.env.local` private and do not commit it. See the [Better Auth installation guide](https://www.better-auth.com/docs/installation) for secret setup.

3. Create or update the database tables from the Drizzle schema:

   ```bash
   npm run db:push
   ```

4. Seed the grading accounts, five demo users and rewards accounts, plus 20 Gift Cards:

   ```bash
   npm run db:seed
   ```

   The seed script avoids recreating users, rewards accounts, and Gift Cards that are already present. Run it against the database configured for the Vercel deployment if the grading accounts are not available there yet.

5. Start the local development server:

   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000).

Run the validation test harness without modifying database records:

```bash
npm run test:validation
```

## Grading login accounts

The required grading accounts are created with Better Auth's password hashing:

| Role | Username | Password |
| --- | --- | --- |
| Admin | `bsmith` | `mysecret` |
| Customer | `pjones` | `acrobat` |

Sign in with either username or email. The original demo accounts below remain available by email.

The seed script also creates these demo accounts. They all use the same password:

| Name | Email | Password |
| --- | --- | --- |
| John Doe | `john@example.com` | `TestPassword123!` |
| Jane Smith | `jane@example.com` | `TestPassword123!` |
| Alice Johnson | `alice@example.com` | `TestPassword123!` |
| Michael Chen | `michael@example.com` | `TestPassword123!` |
| Priya Nair | `priya@example.com` | `TestPassword123!` |

These are public demo credentials for grading only. Do not use them for real accounts or personal data.

## Use Case Traceability

| Use case | Next.js route/action | Database table | Test evidence |
| --- | --- | --- | --- |
| View a List of Gift Cards | `/card-list`; `components/GiftCard.tsx` | `gift_card` | Sign in, confirm each seeded card shows an image, name, and points, then open a card from the list. |
| View Details of One Gift Card | `/card-details/[id]` | `gift_card` | Open a card and verify its image, name, type, value, and points, then return to the list. |
| Add a Gift Card | `/card-add`; `addGiftCardAction` | `gift_card` | Submit valid card details and confirm the new card appears on `/card-list`. |
| Update a Gift Card | `/card-update/[id]`; `updateGiftCardAction` | `gift_card` | Change a card field, save, and confirm the updated value appears on its details page. |
| Delete a Gift Card | `/card-details/[id]`; `DeleteGiftCardButton`; `deleteGiftCardAction` | `gift_card` | Confirm deletion for a selected card and verify that it no longer appears on `/card-list`. |

The use case table lists the Next.js routes and Server Actions that implement the workflows in place of the assignment's PHP pages. The validation harness is in `tests/validation-tests.ts` and reports PASS or FAIL for each input case.
