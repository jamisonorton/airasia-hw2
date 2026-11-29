import Image from "next/image";
import Link from "next/link";
import AuthButton from "@/components/AuthButton";
import ProfileButton from "@/components/ProfileButton";

type HeaderProps = {
  title: string;
};

export default async function Header({ title }: HeaderProps) {
  return (
    <header className="w-full border-b bg-white">
      <nav className="flex h-20 items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/airasia-logo.png"
            alt="AirAsia Logo"
            width={64}
            height={64}
            priority
          />

          <span className="text-2xl font-bold text-gray-900">{title}</span>
        </Link>

        <div className="flex items-center gap-2">
          <AuthButton />
          <ProfileButton />
        </div>
      </nav>
    </header>
  );
}
