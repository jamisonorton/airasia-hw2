"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { giftcard } from "@/lib/db/auth-schema";

export async function deleteGiftCardAction(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/");

  const rawId = formData.get("cardId");
  const cardId = typeof rawId === "string" ? Number(rawId) : NaN;

  if (!Number.isSafeInteger(cardId) || cardId <= 0) {
    redirect("/card-list");
  }

  await db.delete(giftcard).where(eq(giftcard.cardId, cardId));

  revalidatePath("/card-list");
  redirect("/card-list");
}
