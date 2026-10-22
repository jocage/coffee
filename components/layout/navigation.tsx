"use client";

import Link from "next/link";
import { useRef } from "react";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Coffee,
  Compass,
  Home,
  NotebookPen,
  Settings,
  SlidersHorizontal,
  Download,
  Users,
  MessageCircle,
  FolderHeart,
  ShieldAlert,
  User,
  CircleDot,
  Ellipsis,
  X
} from "lucide-react";

const primary = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/recipes", label: "Recipes", icon: BookOpen },
  { href: "/coffees", label: "My Coffees", icon: Coffee },
  { href: "/brews", label: "Brew Journal", icon: NotebookPen },
  { href: "/explore", label: "Explore", icon: Compass }
];
const secondary = [
  { href: "/gear", label: "Equipment", icon: SlidersHorizontal },
  { href: "/export-studio", label: "Export Studio", icon: Download },
  { href: "/collections", label: "Collections", icon: FolderHeart },
  { href: "/community", label: "Community", icon: Users },
  { href: "/messages", label: "Messages", icon: MessageCircle },
  { href: "/profile", label: "Profile", icon: User },
  { href: "/settings", label: "Settings", icon: Settings }
];
export function Navigation({
  admin = false,
  mobile = false
}: {
  admin?: boolean;
  mobile?: boolean;
}) {
  const pathname = usePathname();
  const moreDialog = useRef<HTMLDialogElement>(null);
  const moreTrigger = useRef<HTMLButtonElement>(null);
  const active = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  if (mobile) {
    const tabs = [
      primary[0],
      primary[1],
      { href: "/brews/new", label: "Brew", icon: CircleDot },
      { ...primary[3], label: "Journal" },
      { href: "/profile", label: "More", icon: Ellipsis }
    ];
    return (
      <>
        <nav className="mobile-nav" aria-label="Mobile primary">
          {tabs.map(({ href, label, icon: Icon }) =>
            label === "More" ? (
              <button
                key="more"
                ref={moreTrigger}
                type="button"
                aria-haspopup="dialog"
                aria-label="More destinations"
                className="nav-link"
                onClick={() => moreDialog.current?.showModal()}
              >
                <Icon size={21} strokeWidth={1.6} aria-hidden />
                <span>More</span>
              </button>
            ) : (
              <Link
                key={href}
                href={href}
                aria-current={active(href) ? "page" : undefined}
                className="nav-link"
              >
                <Icon size={21} strokeWidth={1.6} aria-hidden />
                <span>{label}</span>
              </Link>
            )
          )}
        </nav>
        <dialog
          ref={moreDialog}
          onClose={() => moreTrigger.current?.focus({ preventScroll: true })}
          className="more-dialog"
          aria-labelledby="more-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) moreDialog.current?.close();
          }}
        >
          <div className="flex items-center justify-between px-6 py-5">
            <h2 id="more-title" className="text-2xl font-semibold">
              Make it your own.
            </h2>
            <button
              type="button"
              className="icon-link"
              aria-label="Close menu"
              onClick={() => moreDialog.current?.close()}
            >
              <X size={20} />
            </button>
          </div>
          {[primary[2], ...secondary].map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="nav-link"
              aria-current={active(href) ? "page" : undefined}
              onClick={() => moreDialog.current?.close()}
            >
              <Icon size={18} aria-hidden />
              {label}
            </Link>
          ))}
        </dialog>
      </>
    );
  }
  return (
    <nav className="desktop-nav" aria-label="Primary">
      <div>
        {primary.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={active(href) ? "page" : undefined}
            className="nav-link"
          >
            <Icon size={18} strokeWidth={1.6} aria-hidden />
            <span>{label}</span>
          </Link>
        ))}
      </div>
      <div className="nav-secondary">
        {secondary.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            aria-current={active(href) ? "page" : undefined}
            className="nav-link"
          >
            <Icon size={17} strokeWidth={1.6} aria-hidden />
            <span>{label}</span>
          </Link>
        ))}
        {admin && (
          <Link className="nav-link" href="/admin/moderation">
            <ShieldAlert size={17} aria-hidden />
            Moderation
          </Link>
        )}
      </div>
    </nav>
  );
}
