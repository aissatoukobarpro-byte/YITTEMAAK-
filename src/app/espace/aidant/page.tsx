"use client";

import {
  PortalAccess,
  usePortalProfile,
} from "@/components/portal/portal-session";
import { PortalShell } from "@/components/portal/portal-shell";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type SummaryData = {
  balance: number;
  movements: {
    id: string;
    amount: number;
    type: string;
    note: string | null;
    created_at: string;
  }[];
};

const emptySummary: SummaryData = {
  balance: 0,
  movements: [],
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeZone: "Africa/Dakar",
  }).format(new Date(value));
}

export default function AidantDashboardPage() {
  const profileState = usePortalProfile();
  const profile = profileState.status === "ready" ? profileState.profile : null;
  const [summary, setSummary] = useState(emptySummary);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadSummary = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    setError("");

    const client = getSupabaseBrowserClient();
    const [balanceResult, movementsResult] = await Promise.all([
      client
        .from("aidant_balances")
        .select("balance")
        .eq("aidant_id", profile.id)
        .maybeSingle(),
      client
        .from("movements")
        .select("id, amount, type, note, created_at")
        .eq("aidant_id", profile.id)
        .order("created_at", { ascending: false })
        .limit(10),
    ]);

    const failed = [balanceResult.error, movementsResult.error].find(Boolean);

    if (failed) {
      console.error("Could not load family dashboard:", failed.code);
      setError("Impossible de charger votre tableau de bord. Réessayez.");
      setLoading(false);
      return;
    }

    setSummary({
      balance: balanceResult.data?.balance ?? 0,
      movements: movementsResult.data ?? [],
    });
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  return (
    <PortalAccess requiredRole="aidant">
      {profile && (
        <PortalShell
          appRole="aidant"
          email={profile.email}
          title="Espace aidant"
          eyebrow="TABLEAU DE BORD"
          activeHref="/espace/aidant"
          narrow
        >
          {error && (
            <p className="portal-error" role="alert">
              {error}
            </p>
          )}
          <section className="portal-card portal-highlight aidant-dashboard-balance">
            <p className="portal-eyebrow">CRÉDITS DISPONIBLES</p>
            <strong>{loading ? "…" : summary.balance}</strong>
            <span className="portal-muted">crédit</span>
            {summary.balance < 1 && (
              <p className="portal-muted aidant-dashboard-balance-note">
                Solde faible — contactez Yittemaak pour recharger vos crédits.
              </p>
            )}
          </section>

          <div className="portal-grid aidant-dashboard-links">
            <Link
              className="portal-card pad aidant-dashboard-link"
              href="/espace/aidant/seniors"
              style={{ textDecoration: "none" }}
            >
              <h3>Mes seniors</h3>
              <p className="portal-muted">
                Ajoutez un parent, suivez son consentement et son médecin.
              </p>
            </Link>
            <Link
              className="portal-card pad aidant-dashboard-link"
              href="/espace/aidant/consultations"
              style={{ textDecoration: "none" }}
            >
              <h3>Consultations</h3>
              <p className="portal-muted">
                Consultez les comptes-rendus de visite de vos seniors.
              </p>
            </Link>
          </div>

          <section className="portal-section aidant-dashboard-movements">
            <header>
              <h2>Derniers mouvements</h2>
            </header>
            <div className="portal-card portal-table-wrap aidant-dashboard-table">
              <table className="portal-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Mouvement</th>
                    <th>Type</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {!loading && summary.movements.length === 0 && (
                    <tr>
                      <td className="portal-empty" colSpan={4}>
                        Aucun mouvement pour l’instant.
                      </td>
                    </tr>
                  )}
                  {summary.movements.map((movement) => (
                    <tr key={movement.id}>
                      <td>{formatDate(movement.created_at)}</td>
                      <td>
                        {movement.amount > 0 ? "+" : ""}
                        {movement.amount}
                      </td>
                      <td>{movement.type}</td>
                      <td>{movement.note || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </PortalShell>
      )}
    </PortalAccess>
  );
}
