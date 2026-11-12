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
  X
} from "lucide-react";
import { BrewTab } from "./brew-tab";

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
    // The pour timer is full-screen: no tab bar while brewing.
    if (pathname.startsWith("/brew/")) return null;
    const tabs = [
      { href: "/home", label: "Today", icon: Home },
      { href: "/recipes", label: "Recipes", icon: BookOpen },
      { href: "/brews", label: "Journal", icon: NotebookPen }
    ];
    const tab = ({ href, label, icon: Icon }: (typeof tabs)[number]) => (
      <Link
        key={href}
        href={href}
        aria-current={active(href) ? "page" : undefined}
        className="st-tab"
      >
        <Icon size={22} strokeWidth={1.7} aria-hidden />
        <span>{label}</span>
      </Link>
    );
    return (
      <>
        <nav className="mobile-nav st-tabbar" aria-label="Mobile primary">
          {tab(tabs[0])}
          {tab(tabs[1])}
          <BrewTab />
          {tab(tabs[2])}
          <button
            ref={moreTrigger}
            type="button"
            aria-haspopup="dialog"
            aria-label="More destinations"
            className="st-tab"
            aria-current={
              [primary[2], ...secondary].some((item) => active(item.href)) ? "page" : undefined
            }
            onClick={() => moreDialog.current?.showModal()}
          >
            <User size={22} strokeWidth={1.7} aria-hidden />
            <span>Me</span>
          </button>
        </nav>
        <dialog
          ref={moreDialog}
          onClose={() => moreTrigger.current?.focus({ preventScroll: true })}
          className="st-sheet-dialog"
          aria-labelledby="more-title"
          onClick={(event) => {
            if (event.target === event.currentTarget) moreDialog.current?.close();
          }}
        >
          <div className="st-sheet">
            <span className="st-sheet__grab" aria-hidden />
            <div className="st-sheet__head">
              <h2 id="more-title">Your coffee life</h2>
              <button
                type="button"
                className="st-icon-btn"
                aria-label="Close menu"
                onClick={() => moreDialog.current?.close()}
              >
                <X size={20} aria-hidden />
              </button>
            </div>
            <div className="st-menu">
              {[primary[2], ...secondary].map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="st-menu__item"
                  aria-current={active(href) ? "page" : undefined}
                  onClick={() => moreDialog.current?.close()}
                >
                  <Icon size={20} strokeWidth={1.7} aria-hidden />
                  {label}
                </Link>
              ))}
              {admin && (
                <Link
                  className="st-menu__item"
                  href="/admin/moderation"
                  onClick={() => moreDialog.current?.close()}
                >
                  <ShieldAlert size={20} strokeWidth={1.7} aria-hidden />
                  Moderation
                </Link>
              )}
            </div>
          </div>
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
