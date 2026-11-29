import Link from "next/link";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { requireAdmin } from "@/lib/authorization";
import { addCustomerAction } from "../actions/customers";

type CustomerAddProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function CustomerAdd({ searchParams }: CustomerAddProps) {
  await requireAdmin();

  const { error } = await searchParams;

  return (
    <main className="flex flex-1 flex-col gap-6 bg-zinc-50 p-6 dark:bg-black">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold">Add Customer</h1>

        <Link href="/admin" className={buttonVariants({ variant: "outline" })}>
          Admin Dashboard
        </Link>
      </div>

      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>Add New Customer</CardTitle>
          <CardDescription>
            Enter the customer information below.
          </CardDescription>
        </CardHeader>

        <form action={addCustomerAction}>
          <CardContent>
            {error === "invalid" && (
              <p role="alert" className="mb-4 text-sm text-destructive">
                Enter a valid name, email, username, password, and account type.
              </p>
            )}

            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="name">Customer Name</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  maxLength={100}
                  placeholder="e.g. Pat Jones"
                  autoComplete="name"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="username">Username</Label>
                {error === "username-exists" && (
                  <p role="alert" className="text-sm text-destructive">
                    That username is already taken.
                  </p>
                )}
                <Input
                  id="username"
                  name="username"
                  type="text"
                  placeholder="e.g. pjones"
                  autoComplete="username"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                {error === "email-exists" && (
                  <p role="alert" className="text-sm text-destructive">
                    An account with this email already exists.
                  </p>
                )}
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="e.g. pat@example.com"
                  autoComplete="email"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="password">Temporary Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="accountType">Account Type</Label>
                <Select name="accountType" required>
                  <SelectTrigger id="accountType" className="w-full">
                    <SelectValue placeholder="Select an account type" />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectItem value="Standard">Standard</SelectItem>
                    <SelectItem value="Premium">Premium</SelectItem>
                    <SelectItem value="Family">Family</SelectItem>
                    <SelectItem value="Business">Business</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2 pb-4">
                <Label htmlFor="points">Starting Points</Label>
                <Input
                  id="points"
                  name="points"
                  type="number"
                  min="0"
                  step="1"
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

            <Button type="submit">Add Customer</Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
