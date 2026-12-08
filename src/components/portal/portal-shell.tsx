"use client";

import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AppRole } from "./portal-session";

const roleLabels: Record<AppRole, string> = {
  aidant: "Aidant",
  medecin: "Médecin",
  admin: "Admin",
};

const navItems: Record<AppRole, { label: string; href: string }[]> = {
  aidant: [
    { label: "Tableau de bord", href: "/espace/aidant" },
    { label: "Mes seniors", href: "/espace/aidant/seniors" },
    { label: "Consultations", href: "/espace/aidant/consultations" },
  ],
  medecin: [
    { label: "Tableau de bord", href: "/espace/medecin" },
    { label: "Mes disponibilités", href: "/espace/medecin/disponibilites" },
  ],
  admin: [
    { label: "Tableau de bord", href: "/espace/admin" },
    { label: "Utilisateurs", href: "/espace/admin?view=users" },
    { label: "Seniors", href: "/espace/admin?view=seniors" },
    { label: "Crédits", href: "/espace/admin?view=credits" },
    { label: "Aidants", href: "/espace/admin?view=requests" },
    { label: "Médecins", href: "/espace/admin?view=doctors" },
  ],
};

export function PortalShell({
  appRole,
  email,
  title,
  eyebrow = "TABLEAU DE BORD",
  activeHref,
  headerAction,
  headerTools,
  narrow = false,
  hideNavigation = false,
  className = "",
  children,
}: {
  appRole: AppRole;
  email: string;
  title: string;
  eyebrow?: string;
  activeHref: string;
  headerAction?: React.ReactNode;
  headerTools?: React.ReactNode;
  narrow?: boolean;
  hideNavigation?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);
  const [error, setError] = useState("");

  async function signOut() {
    setSigningOut(true);
    setError("");
    try {
      const { error: signOutError } =
        await getSupabaseBrowserClient().auth.signOut();
      if (signOutError) {
        console.error("Supabase sign-out failed:", signOutError.message);
        setError("La déconnexion a échoué. Réessayez.");
        return;
      }
      router.replace("/login");
    } catch {
      console.error("Supabase sign-out request could not be completed.");
      setError("La déconnexion a échoué. Réessayez.");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div
      className={`portal-root portal-root-${appRole}${narrow ? " portal-root-narrow" : ""}${hideNavigation ? " portal-root-no-navigation" : ""}${className ? ` ${className}` : ""}`}
    >
      <header className="portal-header">
        <Link href="/" className="portal-brand" aria-label="Yittemaak, accueil">
          <img src="/assets/yittemaak-logo.png" alt="Yittemaak" />
          <span>{roleLabels[appRole]}</span>
        </Link>
        <div className="portal-account">
          <span>{email}</span>
          {headerTools && (
            <div className="portal-header-tools">{headerTools}</div>
          )}
          <span className="portal-avatar" aria-hidden="true">
            {email.slice(0, 1).toUpperCase()}
          </span>
          <button
            type="button"
            onClick={() => void signOut()}
            disabled={signingOut}
          >
            {signingOut ? "Déconnexion…" : "Déconnexion"}
          </button>
        </div>
      </header>
      <main className="portal-main">
        {!hideNavigation && (
          <div className="portal-heading">
            <div>
              <p className="portal-eyebrow">{eyebrow}</p>
              <h1>{title}</h1>
            </div>
            <div className="portal-heading-actions">
              <nav className="portal-nav" aria-label="Navigation de l’espace">
                {navItems[appRole].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={item.href === activeHref ? "active" : ""}
                    aria-current={item.href === activeHref ? "page" : undefined}
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
              {headerAction}
            </div>
          </div>
        )}
        {error && (
          <p className="portal-error" role="alert">
            {error}
          </p>
        )}
        {children}
      </main>
    </div>
  );
}
