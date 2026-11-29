import Link from "next/link";
import { notFound } from "next/navigation";
import { updateGiftCardAction } from "@/app/actions/gift-cards";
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
import { getGiftCardById } from "@/lib/gift-cards";

type CardUpdateProps = {
  params: Promise<{ id: string }>;
};

export default async function CardUpdate({ params }: CardUpdateProps) {
  await requireAdmin();

  const { id } = await params;
  const cardId = Number(id);

  if (!Number.isSafeInteger(cardId) || cardId <= 0) {
    notFound();
  }

  const card = await getGiftCardById(id);

  if (!card) {
    notFound();
  }

  return (
    <main className="flex flex-1 flex-col gap-6 bg-zinc-50 p-6 dark:bg-black">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold">Update Gift Card</h1>

        <Link href="/admin" className={buttonVariants({ variant: "outline" })}>
          Admin Dashboard
        </Link>
      </div>

      <Card className="w-full max-w-xl">
        <CardHeader>
          <CardTitle>{card.title}</CardTitle>
          <CardDescription>
            Update the gift card information below.
          </CardDescription>
        </CardHeader>

        <form action={updateGiftCardAction}>
          <CardContent>
            <input type="hidden" name="cardId" value={card.id} />

            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="cardName">Card Name</Label>
                <Input
                  id="cardName"
                  name="cardName"
                  type="text"
                  maxLength={100}
                  defaultValue={card.title}
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="cardType">Card Type</Label>
                <select
                  id="cardType"
                  name="cardType"
                  defaultValue={card.type}
                  required
                  className="rounded-md border bg-background px-3 py-2"
                >
                  <option value="Electronic">Electronic</option>
                  <option value="Physical">Physical</option>
                </select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="cardValue">Card Value ($)</Label>
                <Input
                  id="cardValue"
                  name="cardValue"
                  type="number"
                  min="0.01"
                  step="0.01"
                  defaultValue={card.value}
                  required
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="points">Points Required</Label>
                <Input
                  id="points"
                  name="points"
                  type="number"
                  min="1"
                  step="1"
                  defaultValue={card.points}
                  required
                />
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex justify-between gap-4">
            <Link
              href={`/card-details/${card.id}`}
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
