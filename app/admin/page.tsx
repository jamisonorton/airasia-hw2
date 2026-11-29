import { asc, eq } from "drizzle-orm";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireAdmin } from "@/lib/authorization";
import { db } from "@/lib/db";
import { rewards_account, user } from "@/lib/db/auth-schema";

export default async function AdminPage() {
  await requireAdmin();

  const customers = await db
    .select({
      accountId: rewards_account.accountId,
      name: user.name,
      username: user.username,
      email: user.email,
      accountType: rewards_account.accountType,
      points: rewards_account.points,
    })
    .from(rewards_account)
    .innerJoin(user, eq(rewards_account.userId, user.id))
    .where(eq(user.role, "user"))
    .orderBy(asc(user.name));

  return (
    <main className="flex flex-1 flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold">Admin Dashboard</h1>
        <div>
          <Link href="/customer-add" className={buttonVariants()}>
            Add Customer
          </Link>
          <Link
            href="/card-list"
            className={buttonVariants({ variant: "outline" })}
          >
            Gift Card List
          </Link>
        </div>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Username</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Account Type</TableHead>
            <TableHead className="text-right">Points</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {customers.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center">
                No customers found.
              </TableCell>
            </TableRow>
          ) : (
            customers.map((customer) => (
              <TableRow key={customer.accountId}>
                <TableCell>{customer.name}</TableCell>
                <TableCell>{customer.username ?? "—"}</TableCell>
                <TableCell>{customer.email}</TableCell>
                <TableCell>{customer.accountType}</TableCell>
                <TableCell className="text-right">
                  {customer.points.toLocaleString()}
                </TableCell>
                <TableCell>
                  <Link
                    href={`/customer-update/${customer.accountId}`}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                    })}
                  >
                    Update Customer
                  </Link>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </main>
  );
}
