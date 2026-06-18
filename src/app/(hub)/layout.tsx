// src/app/(hub)/layout.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AppShell from "../components/AppShell";

export default function HubLayout({
  children,
}: {
  children: React.ReactNode;
}) { 
  
  const router = useRouter();
  const [checkingAuth, setCheckingAuth] = useState(true);

  useEffect(() => {
    const token =
      localStorage.getItem("accessToken") ??
      sessionStorage.getItem("accessToken");
  
    if (!token) {
      router.replace("/login");
      return;
    }
  
    setCheckingAuth(false);
  }, [router]);

  if (checkingAuth) {
    return null;
  }

  return <AppShell>{children}</AppShell>;
}