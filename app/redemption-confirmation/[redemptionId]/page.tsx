import { and, eq } from "drizzle-orm";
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
import { giftcard, redemption, rewards_account } from "@/lib/db/auth-schema";

type RedemptionConfirmationProps = {
  params: Promise<{ redemptionId: string }>;
};

export default async function RedemptionConfirmation({
  params,
}: RedemptionConfirmationProps) {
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
  const { redemptionId: rawRedemptionId } = await params;
  const redemptionId = Number(rawRedemptionId);

  if (
    !Number.isSafeInteger(userId) ||
    userId <= 0 ||
    !Number.isSafeInteger(redemptionId) ||
    redemptionId <= 0
  ) {
    notFound();
  }

  const [receipt] = await db
    .select({
      id: redemption.id,
      date: redemption.date,
      cardName: giftcard.cardName,
      cardValue: giftcard.cardValue,
      pointsRedeemed: redemption.pointsRedeemed,
      remainingPoints: rewards_account.points,
    })
    .from(redemption)
    .innerJoin(
      rewards_account,
      eq(redemption.accountId, rewards_account.accountId),
    )
    .innerJoin(giftcard, eq(redemption.cardId, giftcard.cardId))
    .where(
      and(eq(redemption.id, redemptionId), eq(rewards_account.userId, userId)),
    )
    .limit(1);

  if (!receipt) {
    notFound();
  }

  const formattedDate = new Date(receipt.date).toLocaleString();
  const formattedValue = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(receipt.cardValue);

  return (
    <main className="flex-1 bg-zinc-50 dark:bg-black">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8 p-6 md:p-10">
        <header>
          <p className="text-sm font-medium text-green-700 dark:text-green-400">
            Redemption complete
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">
            Gift card redeemed
          </h1>
          <p className="mt-2 text-muted-foreground">
            Your redemption has been recorded.
          </p>
        </header>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>{receipt.cardName}</CardTitle>
            <CardDescription>Redeemed on {formattedDate}</CardDescription>
          </CardHeader>

          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border bg-muted/30 p-4">
              <p className="text-sm text-muted-foreground">Gift card value</p>
              <p className="mt-1 text-xl font-semibold">{formattedValue}</p>
            </div>

            <div className="rounded-lg border bg-muted/30 p-4">
              <p className="text-sm text-muted-foreground">Points used</p>
              <p className="mt-1 text-xl font-semibold">
                {receipt.pointsRedeemed.toLocaleString()}
              </p>
            </div>

            <div className="rounded-lg border bg-muted/30 p-4 sm:col-span-2">
              <p className="text-sm text-muted-foreground">
                Available points remaining
              </p>
              <p className="mt-1 text-3xl font-bold">
                {receipt.remainingPoints.toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-3">
          <Link href="/card-list" className={buttonVariants()}>
            Browse Gift Cards
          </Link>
          <Link
            href="/customer-profile"
            className={buttonVariants({ variant: "outline" })}
          >
            View My Profile
          </Link>
        </div>
      </div>
    </main>
  );
}
