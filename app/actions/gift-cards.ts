"use server";

import { and, eq, gte, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { requireAdmin } from "@/lib/authorization";
import { db } from "@/lib/db";
import { giftcard, redemption, rewards_account } from "@/lib/db/auth-schema";
import { validateGiftCardInput } from "@/lib/validation/gift-cards";

export async function addGiftCardAction(formData: FormData) {
  await requireAdmin();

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
  await requireAdmin();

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
  await requireAdmin();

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

export async function purchaseGiftCardAction(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/");
  }

  if (session.user.role !== "user") {
    redirect(session.user.role === "admin" ? "/admin" : "/");
  }

  const rawCardId = formData.get("cardId");
  const cardId = typeof rawCardId === "string" ? Number(rawCardId) : NaN;

  if (!Number.isSafeInteger(cardId) || cardId <= 0) {
    redirect("/card-list?error=invalid-card");
  }

  const userId = Number(session.user.id);

  if (!Number.isSafeInteger(userId) || userId <= 0) {
    redirect("/");
  }

  let redemptionId: number;

  try {
    const result = await db.transaction(async (tx) => {
      // Only redeem an existing card.
      const [card] = await tx
        .select({
          cardId: giftcard.cardId,
          points: giftcard.points,
        })
        .from(giftcard)
        .where(eq(giftcard.cardId, cardId))
        .limit(1);

      if (!card) {
        throw new Error("CARD_NOT_FOUND");
      }

      // Find the account belonging to the signed-in customer.
      const [account] = await tx
        .select({ accountId: rewards_account.accountId })
        .from(rewards_account)
        .where(eq(rewards_account.userId, userId))
        .limit(1);

      if (!account) {
        throw new Error("ACCOUNT_NOT_FOUND");
      }

      // Deduct only if the customer still has enough points.
      const [updatedAccount] = await tx
        .update(rewards_account)
        .set({
          points: sql`${rewards_account.points} - ${card.points}`,
        })
        .where(
          and(
            eq(rewards_account.accountId, account.accountId),
            gte(rewards_account.points, card.points),
          ),
        )
        .returning({ points: rewards_account.points });

      if (!updatedAccount) {
        throw new Error("INSUFFICIENT_POINTS");
      }

      // If this insert fails, the transaction also undoes the deduction.
      const [newRedemption] = await tx
        .insert(redemption)
        .values({
          date: new Date().toISOString(),
          accountId: account.accountId,
          cardId: card.cardId,
          pointsRedeemed: card.points,
        })
        .returning({ id: redemption.id });

      if (!newRedemption) {
        throw new Error("REDEMPTION_FAILED");
      }

      return { id: newRedemption.id };
    });

    redemptionId = result.id;
  } catch (error) {
    const code = error instanceof Error ? error.message : "";

    if (code === "INSUFFICIENT_POINTS") {
      redirect(`/card-details/${cardId}?error=insufficient-points`);
    }

    if (code === "CARD_NOT_FOUND") {
      redirect("/card-list?error=card-unavailable");
    }

    if (code === "ACCOUNT_NOT_FOUND") {
      redirect("/customer-profile?error=account-missing");
    }

    throw error;
  }

  revalidatePath("/card-list");
  revalidatePath(`/card-details/${cardId}`);
  revalidatePath("/customer-profile");

  // Create this receipt page next; it should verify the redemption belongs
  // to the signed-in customer before showing its details.
  redirect(`/redemption-confirmation/${redemptionId}`);
}
