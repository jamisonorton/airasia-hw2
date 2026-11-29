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
import { requireAdmin } from "@/lib/authorization";
import { addGiftCardAction } from "../actions/gift-cards";

type CardAddProps = {
  searchParams: Promise<{ error?: string }>;
};

export default async function CardAdd({ searchParams }: CardAddProps) {
  await requireAdmin();

  const { error } = await searchParams;

  return (
    <main className="flex flex-1 flex-col gap-6 bg-zinc-50 p-6 dark:bg-black">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold">Add Gift Card</h1>

        <Link href="/admin" className={buttonVariants({ variant: "outline" })}>
          Admin Dashboard
        </Link>
      </div>

      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>New Gift Card</CardTitle>
          <CardDescription>
            Enter the gift card information below.
          </CardDescription>
        </CardHeader>

        <form action={addGiftCardAction}>
          <CardContent>
            {error === "invalid" && (
              <p role="alert" className="mb-4 text-sm text-destructive">
                Please enter a card name, choose a valid card type, and provide
                a positive card value and whole-number points amount.
              </p>
            )}
            <div className="flex flex-col gap-6">
              {/* Card Name */}
              <div className="grid gap-2">
                <Label htmlFor="cardName">Card Name</Label>
                <Input
                  id="cardName"
                  name="cardName"
                  type="text"
                  maxLength={100}
                  placeholder="e.g. AirAsia e-Gift Card"
                  required
                />
              </div>

              {/* Card Type */}
              <div className="grid gap-2">
                <Label htmlFor="cardType">Card Type</Label>
                <select
                  id="cardType"
                  name="cardType"
                  required
                  className="rounded-md border bg-background px-3 py-2"
                >
                  <option value="">Select a card type</option>
                  <option value="Electronic">Electronic</option>
                  <option value="Physical">Physical</option>
                </select>
              </div>

              {/* Card Value */}
              <div className="grid gap-2">
                <Label htmlFor="cardValue">Card Value ($)</Label>
                <Input
                  id="cardValue"
                  name="cardValue"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="e.g. 25"
                  required
                />
              </div>

              {/* Points Required */}
              <div className="grid gap-2">
                <Label htmlFor="points">Points Required</Label>
                <Input
                  id="points"
                  name="points"
                  type="number"
                  min="1"
                  step="1"
                  placeholder="e.g. 2500"
                  required
                />
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex justify-between gap-4">
            <Link
              href="/card-list"
              className={buttonVariants({
                variant: "outline",
              })}
            >
              Cancel
            </Link>

            <Button type="submit">Add Gift Card</Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
