import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";

import { updateCustomerAction } from "@/app/actions/customers";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { requireAdmin } from "@/lib/authorization";
import { db } from "@/lib/db";
import { rewards_account, user } from "@/lib/db/auth-schema";

type CustomerUpdateProps = {
  params: Promise<{ accountId: string }>;
  searchParams: Promise<{ error?: string }>;
};

export default async function CustomerUpdate({
  params,
  searchParams,
}: CustomerUpdateProps) {
  await requireAdmin();

  const { accountId: rawAccountId } = await params;
  const accountId = Number(rawAccountId);

  if (!Number.isSafeInteger(accountId) || accountId <= 0) {
    notFound();
  }

  const [customer] = await db
    .select({
      accountId: rewards_account.accountId,
      name: user.name,
      email: user.email,
      accountType: rewards_account.accountType,
      points: rewards_account.points,
    })
    .from(rewards_account)
    .innerJoin(user, eq(rewards_account.userId, user.id))
    .where(eq(rewards_account.accountId, accountId))
    .limit(1);

  if (!customer) {
    notFound();
  }

  const { error } = await searchParams;

  return (
    <main className="flex flex-1 flex-col gap-6 bg-zinc-50 p-6 dark:bg-black">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold">Update Customer</h1>

        <Link href="/admin" className={buttonVariants({ variant: "outline" })}>
          Admin Dashboard
        </Link>
      </div>

      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>{customer.name}</CardTitle>
          <CardDescription>{customer.email}</CardDescription>
        </CardHeader>

        <form action={updateCustomerAction}>
          <CardContent>
            <input type="hidden" name="accountId" value={customer.accountId} />

            {error === "invalid" && (
              <p role="alert" className="mb-4 text-sm text-destructive">
                Choose a valid account type and enter non-negative whole-number
                points.
              </p>
            )}

            <div className="flex flex-col gap-6">
              <div className="grid gap-2 pb-4">
                <Label htmlFor="points">Points</Label>
                <Input
                  id="points"
                  name="points"
                  type="number"
                  min="0"
                  step="1"
                  defaultValue={customer.points}
                  required
                />
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex justify-between gap-4">
            <Link
              href="/admin"
              className={buttonVariants({ variant: "outline" })}
            >
              Cancel
            </Link>
            <Button type="submit">Save Changes</Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
