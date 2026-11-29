import { desc, eq } from "drizzle-orm";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  giftcard,
  redemption,
  rewards_account,
  user,
} from "@/lib/db/auth-schema";

export default async function CustomerProfile() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/");
  }

  if (session.user.role !== "user") {
    redirect(session.user.role === "admin" ? "/admin" : "/");
  }

  const userId = Number(session.user.id);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    notFound();
  }

  const [profile] = await db
    .select({
      accountId: rewards_account.accountId,
      name: user.name,
      email: user.email,
      username: user.username,
      accountType: rewards_account.accountType,
      points: rewards_account.points,
    })
    .from(rewards_account)
    .innerJoin(user, eq(rewards_account.userId, user.id))
    .where(eq(rewards_account.userId, userId))
    .limit(1);

  if (!profile) {
    notFound();
  }

  const purchases = await db
    .select({
      redemptionId: redemption.id,
      date: redemption.date,
      cardName: giftcard.cardName,
      cardValue: giftcard.cardValue,
      pointsRedeemed: redemption.pointsRedeemed,
    })
    .from(redemption)
    .innerJoin(giftcard, eq(redemption.cardId, giftcard.cardId))
    .where(eq(redemption.accountId, profile.accountId))
    .orderBy(desc(redemption.id));

  return (
    <main className="flex-1 bg-zinc-50 dark:bg-black">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 p-6 md:p-10">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              Customer account
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight md:text-4xl">
              My Profile
            </h1>
            <p className="mt-2 text-muted-foreground">
              Your account details and available rewards.
            </p>
          </div>

          <Link
            href="/card-list"
            className={buttonVariants({ variant: "outline" })}
          >
            Back to Gift Cards
          </Link>
        </header>

        <Card className="overflow-hidden border-0 shadow-sm">
          <CardContent className="bg-linear-to-r from-red-700 to-red-500 p-6 text-white sm:p-8">
            <p className="text-sm font-medium text-white/80">
              Available Reward Points
            </p>
            <p className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
              {profile.points.toLocaleString()}
            </p>
            <p className="mt-2 text-sm text-white/80">
              Points available in your rewards account
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>
              Your profile details are shown here.
            </CardDescription>
          </CardHeader>

          <CardContent>
            <dl className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border bg-muted/30 p-4">
                <dt className="text-sm text-muted-foreground">Name</dt>
                <dd className="mt-1 font-medium">{profile.name}</dd>
              </div>

              <div className="rounded-lg border bg-muted/30 p-4">
                <dt className="text-sm text-muted-foreground">Username</dt>
                <dd className="mt-1 font-medium">{profile.username ?? "—"}</dd>
              </div>

              <div className="rounded-lg border bg-muted/30 p-4">
                <dt className="text-sm text-muted-foreground">Email</dt>
                <dd className="mt-1 break-all font-medium">{profile.email}</dd>
              </div>

              <div className="rounded-lg border bg-muted/30 p-4">
                <dt className="text-sm text-muted-foreground">Account Type</dt>
                <dd className="mt-1 font-medium">{profile.accountType}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <section className="flex flex-col gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              Redeemed Gift Cards
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              View your past redemptions and receipts.
            </p>
          </div>

          {purchases.length === 0 ? (
            <Card className="shadow-sm">
              <CardContent className="py-10 text-center text-muted-foreground">
                You haven’t redeemed any gift cards yet.
              </CardContent>
            </Card>
          ) : (
            purchases.map((purchase) => (
              <Card key={purchase.redemptionId} className="shadow-sm">
                <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <CardTitle className="text-xl">
                      {purchase.cardName}
                    </CardTitle>
                    <CardDescription>
                      Redeemed {new Date(purchase.date).toLocaleString()}
                    </CardDescription>
                  </div>

                  <Link
                    href={`/redemption-confirmation/${purchase.redemptionId}`}
                    className={buttonVariants({ variant: "outline" })}
                  >
                    View Receipt
                  </Link>
                </CardHeader>

                <CardContent className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border bg-muted/30 p-4">
                    <p className="text-sm text-muted-foreground">
                      Gift card value
                    </p>
                    <p className="mt-1 font-medium">
                      {new Intl.NumberFormat("en-US", {
                        style: "currency",
                        currency: "USD",
                      }).format(purchase.cardValue)}
                    </p>
                  </div>

                  <div className="rounded-lg border bg-muted/30 p-4">
                    <p className="text-sm text-muted-foreground">Points used</p>
                    <p className="mt-1 font-medium">
                      {purchase.pointsRedeemed.toLocaleString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </section>
      </div>
    </main>
  );
}
