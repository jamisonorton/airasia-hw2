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

The required grading accounts are created with Better Auth's password hashing: I needed to change the passwords to be longer due to the requirements from BetterAuth. So this is the information I used.

| Role | Username | Password |
| --- | --- | --- |
| Admin | `bsmith` | `TestPassword123!` |
| Customer | `pjones` | `TestPassword123!` |
| Customer | `test` | `testing123` |

test account shows redeemed gift cards and receipts already, but feel free to do more buying with the other accounts.

Sign in with either username or email. The original demo accounts below remain available by email.

On a fresh database, the seed script creates these accounts with the same password. It assigns the required grading accounts the `admin` and `user` roles; `user` is the application's Customer role. The five demo accounts do not have usernames set by the seed script.

| Name | Email | Username | Role | Password |
| --- | --- | --- | --- | --- |
| Brian Smith | `bsmith@example.com` | `bsmith` | Admin | `TestPassword123!` |
| Patricia Jones | `pjones@example.com` | `pjones` | Customer (`user`) | `TestPassword123!` |
| John Doe | `john@example.com` | — | Customer (`user`) | `TestPassword123!` |
| Jane Smith | `jane@example.com` | — | Customer (`user`) | `TestPassword123!` |
| Alice Johnson | `alice@example.com` | — | Customer (`user`) | `TestPassword123!` |
| Michael Chen | `michael@example.com` | — | Customer (`user`) | `TestPassword123!` |
| Priya Nair | `priya@example.com` | — | Customer (`user`) | `TestPassword123!` |


These are public demo credentials for grading only. Do not use them for real accounts or personal data.

## Use Case Traceability

| Requirements document use case | Next.js route/action | Database table(s) | Test evidence |
| --- | --- | --- | --- |
| View a List of Gift Cards | `/card-list`; `components/GiftCard.tsx` | `gift_card` | Sign in, confirm each seeded card shows an image, name, and points, then open a card from the list. |
| View Details of One Gift Card | `/card-details/[id]` | `gift_card` | Open a card and verify its image, name, type, value, and points, then return to the list. |
| Add a Gift Card | `/card-add`; `addGiftCardAction` in `app/actions/gift-cards.ts` | `gift_card` | Submit valid card details and confirm the new card appears on `/card-list`. |
| Update a Gift Card | `/card-update/[id]`; `updateGiftCardAction` in `app/actions/gift-cards.ts` | `gift_card` | Change a card field, save, and confirm the updated value appears on its details page. |
| Delete a Gift Card | `/card-details/[id]`; `components/DeleteGiftCardButton.tsx`; `deleteGiftCardAction` in `app/actions/gift-cards.ts` | `gift_card` | Confirm deletion for a selected card and verify that it no longer appears on `/card-list`. |
| Log in to the system | `/`; `components/LoginForm.tsx`; Better Auth handler at `/api/auth/[...all]` | `user`, `account`, `session` | Sign in successfully with the required Admin and Customer accounts; verify each is directed to the appropriate starting page. |
| Log out of the system | `components/AuthButton.tsx`; Better Auth sign-out API | `session` | Sign out, verify return to `/`, then try opening a protected page directly and confirm access is denied. |
| Add a new customer | `/customer-add`; `addCustomerAction` in `app/actions/customers.ts` | `user`, `account`, `rewards_account` | As Admin, create a customer with starting points; verify the customer can sign in and their rewards account shows the starting balance. |
| View customer profile and points | `/customer-profile` | `user`, `rewards_account` | Sign in as a Customer and verify the page shows that customer’s profile and current points, with no customer ID in the URL. |
| Redeem a Gift Card | `/card-details/[id]`; `purchaseGiftCardAction` in `app/actions/gift-cards.ts`; receipt at `/redemption-confirmation/[redemptionId]` | `rewards_account`, `gift_card`, `redemption` | Redeem with sufficient points and verify the receipt and reduced balance. Try with insufficient points and verify no redemption is recorded and the balance is unchanged. |

The use case table lists the Next.js routes and Server Actions that implement the workflows in place of the assignment's PHP pages. The validation harness is in `tests/validation-tests.ts` and reports PASS or FAIL for each input case.
