import { headers } from "next/headers";
import Image from "next/image";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { purchaseGiftCardAction } from "@/app/actions/gift-cards";
import DeleteGiftCardButton from "@/components/DeleteGiftCardButton";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { getGiftCardById } from "@/lib/gift-cards";

type CardDetailsProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
};

export default async function CardDetails({
  params,
  searchParams,
}: CardDetailsProps) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/");
  }

  const { id } = await params;
  const { error } = await searchParams;
  const card = await getGiftCardById(id);

  if (!card) {
    notFound();
  }

  return (
    <main className="flex flex-1 flex-col gap-6 bg-zinc-50 p-6 font-sans dark:bg-black">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-bold">Gift Card Details</h1>

        <div className="flex items-center gap-3">
          {session.user.role === "admin" && (
            <>
              <Link
                href={`/card-update/${card.id}`}
                className={buttonVariants()}
              >
                Update Gift Card
              </Link>
              <DeleteGiftCardButton cardId={card.id} cardName={card.title} />
              <Link
                href="/admin"
                className={buttonVariants({ variant: "outline" })}
              >
                Admin Dashboard
              </Link>
            </>
          )}
        </div>
      </div>

      <Link href="/card-list" className="text-sm text-gray-500 hover:underline">
        ← Back to Gift Cards
      </Link>

      {error === "insufficient-points" && (
        <p role="alert" className="text-sm font-medium text-destructive">
          You don’t have enough points to redeem this gift card.
        </p>
      )}

      {error === "invalid-card" && (
        <p role="alert" className="text-sm font-medium text-destructive">
          This gift card selection is invalid. Please try again.
        </p>
      )}

      <Card className="w-full max-w-3xl">
        <CardHeader>
          <CardTitle className="text-2xl">{card.title}</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="grid gap-8 md:grid-cols-2">
            <div className="relative aspect-[1.55] w-full overflow-hidden rounded-lg border bg-gray-100">
              <Image
                src={card.image}
                alt={card.title}
                fill
                sizes="(max-width: 768px) 100vw, 400px"
                className="object-contain"
              />
            </div>

            <div className="flex flex-col gap-6">
              <div>
                <p className="text-sm text-gray-500">Card Name</p>
                <p className="text-xl font-semibold">{card.title}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Card Type</p>
                <p className="text-lg font-medium">{card.type}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Card Value</p>
                <p className="text-lg font-medium">
                  ${card.value.toLocaleString()}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Points Required</p>
                <p className="text-2xl font-bold">
                  {card.points.toLocaleString()} points
                </p>
              </div>

              {session.user.role === "user" && (
                <form action={purchaseGiftCardAction}>
                  <input type="hidden" name="cardId" value={card.id} />
                  <Button type="submit" className="w-full">
                    Confirm Redemption
                  </Button>
                </form>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
