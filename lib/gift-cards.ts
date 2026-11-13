import "server-only";

import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { giftcard } from "@/lib/db/auth-schema";

export type GiftCardData = {
  id: string;
  title: string;
  type: string;
  value: number;
  points: number;
  image: string;
};

const imageRules = [
  ["airasia", "/airasia.png"],
  ["coffee house", "/coffee_house.png"],
  ["fresh market", "/fresh_market.png"],
  ["dining", "/dining.png"],
  ["ride share", "/ride_share.png"],
  ["bookstore", "/bookstore.png"],
  ["movie tickets", "/movie_tickets.png"],
  ["music store", "/music_store.png"],
  ["electronics shop", "/electronics_shop.png"],
  ["fashion store", "/fashion_store.png"],
  ["travel essentials", "/travel_essentials.png"],
] as const;

export function getGiftCardImage(cardName: string): string {
  const name = cardName.toLowerCase();
  return (
    imageRules.find(([keyword]) => name.includes(keyword))?.[1] ?? "/window.svg"
  );
}

export async function getGiftCards(): Promise<GiftCardData[]> {
  const rows = await db.select().from(giftcard).orderBy(asc(giftcard.cardName));

  return rows.map((card) => ({
    id: String(card.cardId),
    title: card.cardName,
    type: card.cardType,
    value: card.cardValue,
    points: card.points,
    image: getGiftCardImage(card.cardName),
  }));
}

export async function getGiftCardById(
  id: string,
): Promise<GiftCardData | undefined> {
  const cardId = Number(id);

  if (!Number.isSafeInteger(cardId) || cardId <= 0) {
    return undefined;
  }

  const [card] = await db
    .select()
    .from(giftcard)
    .where(eq(giftcard.cardId, cardId))
    .limit(1);

  if (!card) return undefined;

  return {
    id: String(card.cardId),
    title: card.cardName,
    type: card.cardType,
    value: card.cardValue,
    points: card.points,
    image: getGiftCardImage(card.cardName),
  };
}
