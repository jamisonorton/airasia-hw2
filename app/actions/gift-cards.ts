"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { giftcard } from "@/lib/db/auth-schema";
import { validateGiftCardInput } from "@/lib/validation/gift-cards";

export async function addGiftCardAction(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/");

  const result = validateGiftCardInput({
    cardName: formData.get("cardName"),
    cardType: formData.get("cardType"),
    cardValue: formData.get("cardValue"),
    points: formData.get("points"),
  });

  if (!result.valid) redirect("/card-add?error=invalid");

  await db.insert(giftcard).values(result.data);

  revalidatePath("/card-list");
  redirect("/card-list");
}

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

  if (formData.get("confirmDelete") !== "yes") {
    redirect(`/card-details/${cardId}`);
  }

  await db.delete(giftcard).where(eq(giftcard.cardId, cardId));

  revalidatePath("/card-list");
  redirect("/card-list");
}

export async function updateGiftCardAction(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) redirect("/");

  const rawId = formData.get("cardId");
  const cardId = typeof rawId === "string" ? Number(rawId) : NaN;

  if (!Number.isSafeInteger(cardId) || cardId <= 0) {
    redirect("/card-list");
  }

  const result = validateGiftCardInput({
    cardName: formData.get("cardName"),
    cardType: formData.get("cardType"),
    cardValue: formData.get("cardValue"),
    points: formData.get("points"),
  });

  if (!result.valid) {
    redirect(`/card-update/${cardId}?error=invalid`);
  }

  const [updatedCard] = await db
    .update(giftcard)
    .set(result.data)
    .where(eq(giftcard.cardId, cardId))
    .returning({ cardId: giftcard.cardId });

  if (!updatedCard) redirect("/card-list");

  revalidatePath("/card-list");
  revalidatePath(`/card-details/${cardId}`);
  redirect(`/card-details/${cardId}`);
}
