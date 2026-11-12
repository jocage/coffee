import { Bell, Plus } from "lucide-react";
import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Avatar } from "@/components/ui/avatar";
import { CoffeeLogo } from "@/components/coffee/logo";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { getCurrentUser } from "@/lib/data/queries";
import { AuthRequiredError } from "@/lib/data/repositories";
import { isAdminProfile } from "@/lib/permissions/admin";
import { Navigation } from "./navigation";
import { Reveal } from "@/components/motion/reveal";

export async function AppShell({ children }: { children: ReactNode }) {
  let user;
  try {
    user = await getCurrentUser();
  } catch (error) {
    if (error instanceof AuthRequiredError) redirect("/sign-in");
    throw error;
  }
  return (
    <div className="steep-app">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <aside className="app-sidebar">
        <CoffeeLogo />
        <Navigation admin={isAdminProfile(user)} />
        <div className="sidebar-footer">
          <p>
            GOOD COFFEE.
            <br />A BRIGHTER DAY.
          </p>
          <span className="brand-rule" />
          <div className="sidebar-user">
            <Avatar src={user.avatarUrl} alt={user.displayName} size="sm" />
            <Link href="/profile" className="min-w-0 flex-1 truncate text-xs">
              {user.displayName}
            </Link>
            <SignOutButton compact />
          </div>
        </div>
      </aside>
      <div className="app-workspace">
        <header className="app-topbar">
          <div className="mobile-wordmark">
            <CoffeeLogo />
          </div>
          <span className="topbar-message">A more mindful way to brew.</span>
          <div className="flex items-center gap-4">
            <Link href="/notifications" className="icon-link" aria-label="Notifications">
              <Bell size={19} strokeWidth={1.6} />
            </Link>
            <Link className="new-brew-link" href="/brews/new">
              <Plus size={16} aria-hidden />
              New brew
            </Link>
            <Link href="/profile" className="hidden sm:block" aria-label="Your profile">
              <Avatar src={user.avatarUrl} alt={user.displayName} size="sm" />
            </Link>
          </div>
        </header>
        <main id="main-content" className="app-content">
          <Reveal>{children}</Reveal>
        </main>
      </div>
      <Navigation mobile admin={isAdminProfile(user)} />
    </div>
  );
}
