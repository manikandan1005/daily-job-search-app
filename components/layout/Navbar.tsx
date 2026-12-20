"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Container from "@/components/layout/Container";
import {
  GUIDES_NAV_GROUP,
  NAVBAR_UI,
  PRIMARY_NAV_LINKS,
  SITE_BRAND,
  type NavLinkItem,
} from "@/constants/site";
import { useTheme } from "@/theme/ThemeProvider";
import { cn } from "@/utils/cn";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [guidesOpen, setGuidesOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isDark, toggleTheme } = useTheme();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const guidesRef = useRef<HTMLDivElement>(null);
  const currentSearch = searchParams.get("search") ?? "";

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (guidesRef.current && !guidesRef.current.contains(event.target as Node)) {
        setGuidesOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const isActiveLink = (item: NavLinkItem): boolean => {
    if (item.matchKey === "path") {
      if (item.matchValue === "/") {
        return (
          (pathname === "/" || pathname === "/job") &&
          !searchParams.get("type") &&
          !searchParams.get("mode")
        );
      }
      return pathname === item.matchValue;
    }
    if (pathname !== "/" && pathname !== "/job") return false;
    if (item.matchKey === "type") {
      return searchParams.get("type") === item.matchValue;
    }
    if (item.matchKey === "mode") {
      return searchParams.get("mode") === item.matchValue;
    }
    return false;
  };

  const handleSearchSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const trimmed = String(formData.get("search") ?? "").trim();
    const nextParams = new URLSearchParams(searchParams.toString());
    nextParams.delete("page");
    if (trimmed) {
      nextParams.set("search", trimmed);
    } else {
      nextParams.delete("search");
    }
    const qs = nextParams.toString();
    router.push(qs ? `/?${qs}` : "/");
    setSearchOpen(false);
    setMenuOpen(false);
  };

  const closeAll = () => {
    setMenuOpen(false);
    setGuidesOpen(false);
  };

  return (
    <header
      className="sticky top-0 z-40 w-full bg-surface-raised border-b border-border"
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          setMenuOpen(false);
          setGuidesOpen(false);
          setSearchOpen(false);
        }
      }}
    >
      <Container>
        <nav
          aria-label={NAVBAR_UI.navAriaLabel}
          className="flex items-center justify-between gap-3 h-16 tab:h-[72px] lap1:h-[72px] lap2:h-20 desk:h-20 xdesk:h-[88px]"
        >
          {/* Brand Logo */}
          <Link
            href="/"
            onClick={closeAll}
            className="inline-flex items-center font-heading font-extrabold tracking-tight text-xl tab:text-2xl desk:text-[26px] text-text no-underline shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-sm"
          >
            <span className="text-brand-accent">{SITE_BRAND.openTag}</span>
            <span>{SITE_BRAND.name}</span>
            <span className="text-brand-accent">{SITE_BRAND.closeTag}</span>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden lap1:flex items-center gap-1 lap2:gap-2 desk:gap-3">
            {PRIMARY_NAV_LINKS.map((item) => {
              const active = isActiveLink(item);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={closeAll}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "px-2.5 lap2:px-3 py-2 rounded-sm text-sm lap2:text-[15px] desk:text-base font-medium transition-colors no-underline whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    active
                      ? "text-primary font-semibold bg-primary-soft"
                      : "text-text-secondary hover:text-text hover:bg-hover",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}

            {/* Guides Dropdown */}
            <div ref={guidesRef} className="relative">
              <button
                type="button"
                aria-expanded={guidesOpen}
                aria-haspopup="menu"
                onClick={() => setGuidesOpen((prev) => !prev)}
                className="inline-flex items-center gap-1 px-2.5 lap2:px-3 py-2 rounded-sm text-sm lap2:text-[15px] desk:text-base font-medium text-text-secondary hover:text-text hover:bg-hover transition-colors cursor-pointer bg-transparent border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <span>{GUIDES_NAV_GROUP.label}</span>
                <svg
                  className={cn(
                    "w-4 h-4 transition-transform duration-200",
                    guidesOpen && "rotate-180",
                  )}
                  viewBox="0 0 20 20"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                    clipRule="evenodd"
                  />
                </svg>
              </button>

              {guidesOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-48 rounded-md border border-border bg-surface-raised shadow-lg py-1.5 z-50"
                >
                  {GUIDES_NAV_GROUP.items.map((sub) => (
                    <Link
                      key={sub.href}
                      href={sub.href}
                      role="menuitem"
                      onClick={closeAll}
                      className="block px-4 py-2.5 text-sm font-medium text-text-secondary hover:text-primary hover:bg-hover no-underline transition-colors"
                    >
                      {sub.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Actions: Search, Theme Toggle, Mobile Hamburger */}
          <div className="flex items-center gap-1.5 tab:gap-2 shrink-0">
            <button
              type="button"
              aria-label={
                searchOpen ? NAVBAR_UI.closeSearchLabel : NAVBAR_UI.openSearchLabel
              }
              aria-expanded={searchOpen}
              onClick={() => setSearchOpen((prev) => !prev)}
              className="inline-flex items-center justify-center w-11 h-11 rounded-md text-text-secondary hover:text-text hover:bg-hover transition-colors cursor-pointer bg-transparent border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </button>

            <button
              type="button"
              aria-label={
                isDark
                  ? NAVBAR_UI.themeToggleLightLabel
                  : NAVBAR_UI.themeToggleDarkLabel
              }
              onClick={toggleTheme}
              className="inline-flex items-center justify-center w-11 h-11 rounded-md text-text-secondary hover:text-text hover:bg-hover transition-colors cursor-pointer bg-transparent border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {isDark ? (
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                </svg>
              ) : (
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              )}
            </button>

            <button
              id="nav-toggle"
              type="button"
              aria-label={
                menuOpen ? NAVBAR_UI.closeMenuLabel : NAVBAR_UI.openMenuLabel
              }
              aria-controls="mobile-nav-menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="lap1:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-border bg-surface-raised text-text hover:bg-hover transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <svg
                className="w-5 h-5"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path
                  d={menuOpen ? "M5 5l14 14M19 5L5 19" : "M3 6h18M3 12h18M3 18h18"}
                />
              </svg>
            </button>
          </div>
        </nav>

        {/* Expandable Search Bar */}
        {searchOpen && (
          <form
            onSubmit={handleSearchSubmit}
            className="pb-4 pt-1 flex flex-col tab:flex-row gap-2.5 border-t border-border"
          >
            <input
              key={currentSearch}
              ref={searchInputRef}
              name="search"
              type="search"
              defaultValue={currentSearch}
              placeholder={NAVBAR_UI.searchPlaceholder}
              aria-label={NAVBAR_UI.searchPlaceholder}
              className="flex-1 h-12 tab:h-12 lap1:h-11 lap2:h-12 desk:h-[52px] xdesk:h-14 px-4 rounded-md border border-border bg-surface text-text placeholder:text-text-muted text-sm lap2:text-base focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <button
              type="submit"
              className="h-12 tab:h-12 lap1:h-11 lap2:h-12 desk:h-[52px] xdesk:h-14 px-6 rounded-md bg-primary text-on-primary hover:bg-primary-hover font-semibold text-base desk:text-lg transition-colors cursor-pointer border-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {NAVBAR_UI.searchSubmitLabel}
            </button>
          </form>
        )}

        {/* Mobile / Tablet Collapsible Menu */}
        {menuOpen && (
          <div
            id="mobile-nav-menu"
            className="lap1:hidden border-t border-border py-3 flex flex-col gap-1"
          >
            {PRIMARY_NAV_LINKS.map((item) => {
              const active = isActiveLink(item);
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={closeAll}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "min-h-11 flex items-center px-3 rounded-md text-base font-medium no-underline transition-colors",
                    active
                      ? "bg-primary-soft text-primary font-semibold"
                      : "text-text-secondary hover:text-text hover:bg-hover",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <div className="mt-2 pt-2 border-t border-border flex flex-col gap-1">
              <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-text-muted">
                {GUIDES_NAV_GROUP.label}
              </span>
              {GUIDES_NAV_GROUP.items.map((sub) => (
                <Link
                  key={sub.href}
                  href={sub.href}
                  onClick={closeAll}
                  className="min-h-11 flex items-center px-3 rounded-md text-base font-medium text-text-secondary hover:text-text hover:bg-hover no-underline transition-colors"
                >
                  {sub.label}
                </Link>
              ))}
            </div>
          </div>
        )}
      </Container>
    </header>
  );
}
