"use client"
import { usePathname, useRouter } from "next/navigation";
import { ReactNode, useEffect, useState } from "react"

type AuthGuardProps = {
    children: ReactNode
}
export function AuthGuard({children}: AuthGuardProps) {
    const router = useRouter()
    const pathname = usePathname();
    const [authenticated, setAuthenticated] = useState<boolean>(false)

    useEffect(() => {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        const locale = pathname.split("/")[1] || "en";
        router.replace(`/${locale}/login`);
        return;
      }

      setAuthenticated(true);
    }, [router, pathname]);

    if(!authenticated) return null

    return <>{children}</>
}