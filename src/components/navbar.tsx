"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { siteConfig } from "@/config/site";
import { authClient } from "@/lib/auth-client";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "./ui/button";

export function Navbar() {
  const { data: session } = authClient.useSession();
  const router = useRouter();

  const handleSignOut = async () => {
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b-2 border-foreground bg-background/95 backdrop-blur-sm">
      <div className="container mx-auto flex h-20 items-center justify-between px-4 uppercase tracking-widest">
        <div className="flex items-center gap-10">
          <Link href="/" className="flex items-center space-x-2">
            <span className="inline-block font-black text-xl">
              {siteConfig.name}
            </span>
          </Link>
          <nav className="hidden md:flex gap-8">
            <Link
              href="/dashboard"
              className="text-sm font-bold text-muted-foreground hover:text-foreground transition-all hover:underline decoration-2 underline-offset-4"
            >
              Dashboard
            </Link>
            <Link
              href="/profile"
              className="text-sm font-bold text-muted-foreground hover:text-foreground transition-all hover:underline decoration-2 underline-offset-4"
            >
              Profile
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-6">
          <nav className="flex items-center gap-4">
            {!session ? (
              <>
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="font-bold border-none hover:bg-transparent hover:underline">
                    Login
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="font-bold">Get Started</Button>
                </Link>
              </>
            ) : (
              <Button onClick={handleSignOut} variant="ghost" size="sm" className="font-bold border-none hover:bg-transparent hover:underline">
                Sign Out
              </Button>
            )}
            <ThemeToggle />
          </nav>
        </div>
      </div>
    </header>
  );
}
