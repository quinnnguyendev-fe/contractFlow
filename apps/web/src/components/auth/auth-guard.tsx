"use client";

import { type ReactNode, useEffect, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";

type AuthGuardProps = {
  children: ReactNode;
};

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getSnapshot() {
  return Boolean(localStorage.getItem("accessToken"));
}

function getServerSnapshot() {
  return null;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const router = useRouter();
  const pathname = usePathname();

  const authenticated = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  useEffect(() => {
    if (authenticated === false) {
      const locale = pathname.split("/")[1] || "en";
      router.replace(`/${locale}/login`);
    }
  }, [authenticated, pathname, router]);

  if (authenticated !== true) return null;

  return <>{children}</>;
}
