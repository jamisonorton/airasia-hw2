"use server";

import { eq, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { requireAdmin } from "@/lib/authorization";
import { db } from "@/lib/db";
import { rewards_account, user } from "@/lib/db/auth-schema";
import { validateCustomerInput } from "@/lib/validation/customers";

export async function addCustomerAction(formData: FormData) {
  await requireAdmin();

  const result = validateCustomerInput({
    name: formData.get("name"),
    email: formData.get("email"),
    username: formData.get("username"),
    password: formData.get("password"),
    accountType: formData.get("accountType"),
    points: formData.get("points"),
  });

  if (!result.valid) {
    redirect("/customer-add?error=invalid");
  }

  const email = result.data.email.toLowerCase();
  const username = result.data.username.toLowerCase();

  const [existing] = await db
    .select({ email: user.email, username: user.username })
    .from(user)
    .where(or(eq(user.email, email), eq(user.username, username)))
    .limit(1);

  if (existing?.email.toLowerCase() === email) {
    redirect("/customer-add?error=email-exists");
  }

  if (existing?.username?.toLowerCase() === username) {
    redirect("/customer-add?error=username-exists");
  }

  await auth.api.createUser({
    body: {
      name: result.data.name,
      email,
      password: result.data.password,
      role: "user",
      data: { username },
    },
    headers: await headers(),
  });

  const [newUser] = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, email))
    .limit(1);

  if (!newUser) {
    throw new Error("Created customer was not found.");
  }

  await db.insert(rewards_account).values({
    userId: newUser.id,
    accountType: result.data.accountType,
    points: result.data.points,
  });

  revalidatePath("/admin");
  redirect("/admin");
}

export async function updateCustomerAction(formData: FormData) {
  await requireAdmin();

  const rawAccountId = formData.get("accountId");
  const accountId =
    typeof rawAccountId === "string" ? Number(rawAccountId) : NaN;

  if (!Number.isSafeInteger(accountId) || accountId <= 0) {
    redirect("/admin");
  }

  const rawPoints = formData.get("points");
  const points =
    typeof rawPoints === "string" && rawPoints.trim() !== ""
      ? Number(rawPoints)
      : NaN;

  if (!Number.isSafeInteger(points) || points < 0) {
    redirect(`/customer-update/${accountId}?error=invalid`);
  }

  const [updatedAccount] = await db
    .update(rewards_account)
    .set({ points })
    .where(eq(rewards_account.accountId, accountId))
    .returning({ accountId: rewards_account.accountId });

  if (!updatedAccount) {
    redirect("/admin");
  }

  revalidatePath("/admin");
  revalidatePath(`/customer-update/${accountId}`);
  redirect("/admin");
}
