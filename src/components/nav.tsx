import Link from "next/link";

import { auth } from "@/auth";
import { logout } from "@/lib/actions/auth";
import { Button, buttonVariants } from "@/components/ui/button";

export async function Nav() {
  const session = await auth();

  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-lg font-semibold">
          Nearby
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          {session?.user ? (
            <>
              <Link href="/listings/new" className="text-muted-foreground hover:text-foreground">
                Sell something
              </Link>
              <Link href="/favorites" className="text-muted-foreground hover:text-foreground">
                Favorites
              </Link>
              <Link href="/messages" className="text-muted-foreground hover:text-foreground">
                Messages
              </Link>
              <Link href="/dashboard" className="text-muted-foreground hover:text-foreground">
                My listings
              </Link>
              <form action={logout}>
                <Button variant="ghost" size="sm" type="submit">
                  Sign out
                </Button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="text-muted-foreground hover:text-foreground">
                Sign in
              </Link>
              <Link href="/signup" className={buttonVariants({ size: "sm" })}>
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
