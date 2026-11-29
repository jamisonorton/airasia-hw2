import { headers } from "next/headers";
import { redirect } from "next/navigation";

import LoginForm from "@/components/LoginForm";
import { auth } from "@/lib/auth";

export default async function Home() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Checking for login. If customer send to card-list; if admin send to admin
  if (session) {
    if (session.user.role === "admin") redirect("/admin");
    redirect("/card-list");
  }

  // Otherwise display the login screen.
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 p-4 font-sans dark:bg-black">
      <LoginForm />
    </main>
  );
}
