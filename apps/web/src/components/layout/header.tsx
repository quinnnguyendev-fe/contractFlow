"use client";

import { Search } from "lucide-react";
import { ThemeToggle } from "./theme-toggle";
import { NotificationsPopover } from "../notifications-popover";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { usePathname, useRouter } from "@/i18n/navigation";

export function Header() {
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  function handleLogout() {
    localStorage.removeItem("accessToken");
    router.push("/login", { locale });
  }

  function handleLanguageChange() {
    const nextLocale = locale === "en" ? "vi" : "en";
    const query = searchParams.toString();
    const href = query ? `${pathname}?${query}` : pathname;

    router.replace(href, { locale: nextLocale });
  }

  return (
    <header className="flex h-16 items-center justify-between border-b bg-background px-6">
      <div>
        <h1 className="text-lg font-semibold">Dashboard</h1>
      </div>

      <div className="flex items-center gap-4">
        <ThemeToggle />

        <button
          type="button"
          onClick={handleLanguageChange}
          aria-label="Switch language"
          className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          {locale === "en" ? "VI" : "EN"}
        </button>

        <button
          type="button"
          aria-label="Search"
          className="rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <Search className="size-5" />
        </button>

        <NotificationsPopover />

        <button
          type="button"
          aria-label="Logout"
          onClick={handleLogout}
          className="flex size-9 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground transition-opacity hover:opacity-80"
        >
          Q
        </button>
      </div>
    </header>
  );
}
