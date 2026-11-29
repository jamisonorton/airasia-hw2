import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";

import GiftCard from "@/components/GiftCard";
import { buttonVariants } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { getGiftCards } from "@/lib/gift-cards";

export default async function CardList() {
  // Get the currently authenticated user
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Redirect unauthenticated users to login
  if (!session) {
    redirect("/");
  }

  const giftCards = await getGiftCards();

  return (
    <main className="flex flex-1 flex-col gap-8 bg-zinc-50 p-4 font-sans dark:bg-black">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold">Gift Cards</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Welcome, {session.user.name}!
          </p>
        </div>

        {session.user.role === "admin" && (
          <div className="flex flex-wrap gap-3">
            <Link
              href="/card-add"
              className={buttonVariants({
                variant: "default",
                className: "w-48",
              })}
            >
              Add Gift Card
            </Link>

            <Link
              href="/admin"
              className={buttonVariants({ variant: "outline" })}
            >
              Admin Dashboard
            </Link>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {giftCards.map((card) => (
          <GiftCard key={card.id} {...card} />
        ))}
      </div>
    </main>
  );
}
