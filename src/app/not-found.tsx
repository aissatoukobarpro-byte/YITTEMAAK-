"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

// Comme sur le site original : toute route inconnue redirige vers l'accueil.
export default function NotFound() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/");
  }, [router]);
  return null;
}
