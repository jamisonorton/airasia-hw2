import { headers } from "next/headers";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { auth } from "@/lib/auth";

export default async function ProfileButton() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session || session.user.role !== "user") {
    return null;
  }

  return (
    <Link
      href="/customer-profile"
      className={buttonVariants({ variant: "outline" })}
    >
      My Profile
    </Link>
  );
}
