"use client";

import {
  PortalAccess,
  usePortalProfile,
} from "@/components/portal/portal-session";
import { PortalShell } from "@/components/portal/portal-shell";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { useCallback, useEffect, useRef, useState } from "react";

type Report = {
  id: string;
  created_at: string;
  seen_at: string | null;
  content_sections: Record<string, unknown> | null;
  senior: { full_name: string } | null;
};

const sectionLabels: Record<string, string> = {
  diagnostic: "Diagnostic",
  observations: "Observations",
  plaintes: "Plaintes",
  evaluation_geriatrique: "Évaluation gériatrique",
  recommandations: "Recommandations",
  analyse_paraclinique: "Analyse paraclinique",
  niveau_alerte: "Niveau d’alerte",
  suivi_prochain_rdv: "Prochain rendez-vous",
};

const geriatricLabels: Record<string, string> = {
  mobilite: "Mobilité",
  nutrition: "Nutrition",
  cognition: "Cognition",
  vision_audition: "Vision et audition",
  psychologie: "Psychologie",
};

function displayContent(value: unknown): string {
  if (Array.isArray(value))
    return value.map(displayContent).filter(Boolean).join(", ");
  if (typeof value === "object" && value !== null) {
    return Object.entries(value)
      .map(([key, item]) => {
        const content = displayContent(item);
        if (!content) return "";
        const label = geriatricLabels[key] ?? key;
        return `${label} : ${content}`;
      })
      .filter(Boolean)
      .join("\n");
  }
  if (typeof value === "string" || typeof value === "number")
    return String(value);
  if (typeof value === "boolean") return value ? "Oui" : "Non";
  return "";
}

export default function AidantConsultationsPage() {
  const profileState = usePortalProfile();
  const profile = profileState.status === "ready" ? profileState.profile : null;
  const [reports, setReports] = useState<Report[]>([]);
  const [selected, setSelected] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const reportDialogRef = useRef<HTMLDialogElement>(null);

  const loadReports = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    setError("");
    const { data, error: queryError } = await getSupabaseBrowserClient()
      .from("reports")
      .select(
        "id, created_at, seen_at, content_sections, senior:seniors(full_name)",
      )
      .eq("aidant_id", profile.id)
      .order("created_at", { ascending: false });

    if (queryError) {
      console.error("Could not load family reports:", queryError.code);
      setError("Impossible de charger vos comptes-rendus.");
    } else {
      setReports(
        (data ?? []).map(
          (report): Report => ({
            ...report,
            senior: Array.isArray(report.senior)
              ? (report.senior[0] ?? null)
              : report.senior,
          }),
        ),
      );
    }
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  useEffect(() => {
    const dialog = reportDialogRef.current;
    if (!dialog) return;

    if (selected && !dialog.open) dialog.showModal();
    if (!selected && dialog.open) dialog.close();
  }, [selected]);

  async function openReport(report: Report) {
    setError("");
    let reportToOpen = report;
    if (!report.seen_at) {
      const { error: seenError } = await getSupabaseBrowserClient().rpc(
        "mark_report_seen",
        { p_report_id: report.id },
      );
      if (seenError) {
        console.error("Could not record report read:", seenError.code);
        setError(
          "Le compte-rendu ne peut pas être marqué comme lu. Réessayez.",
        );
        return;
      }

      const seenAt = new Date().toISOString();
      reportToOpen = { ...report, seen_at: seenAt };
      setReports((current) =>
        current.map((item) =>
          item.id === reportToOpen.id ? reportToOpen : item,
        ),
      );
    }
    setSelected(reportToOpen);
  }

  return (
    <PortalAccess requiredRole="aidant">
      {profile && (
        <PortalShell
          appRole="aidant"
          email={profile.email}
          title="Consultations"
          eyebrow="SUIVI DE VOS PROCHES"
          activeHref="/espace/aidant/consultations"
        >
          <p className="portal-muted">
            Les comptes-rendus sont consultables uniquement dans votre espace
            sécurisé.
          </p>
          {error && (
            <p className="portal-error" role="alert">
              {error}
            </p>
          )}
          {loading ? (
            <p className="portal-muted">Chargement des comptes-rendus…</p>
          ) : reports.length === 0 ? (
            <div className="portal-card portal-empty">
              Aucun compte-rendu disponible pour le moment.
            </div>
          ) : (
            <div className="portal-list">
              {reports.map((report) => (
                <article className="portal-card pad" key={report.id}>
                  <div
                    className="portal-list-item"
                    style={{ border: 0, padding: 0 }}
                  >
                    <div>
                      <h3>{report.senior?.full_name ?? "Votre proche"}</h3>
                      <p className="portal-muted">
                        Compte-rendu du{" "}
                        {new Intl.DateTimeFormat("fr-FR", {
                          dateStyle: "long",
                          timeZone: "Africa/Dakar",
                        }).format(new Date(report.created_at))}
                      </p>
                    </div>
                    <div>
                      <span className="portal-label">
                        {report.seen_at ? "Lu" : "Nouveau"}
                      </span>{" "}
                      <button
                        type="button"
                        className="portal-button"
                        onClick={() => void openReport(report)}
                      >
                        Consulter
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          <dialog
            ref={reportDialogRef}
            className="aidant-report-dialog"
            aria-labelledby="report-title"
            onCancel={(event) => {
              event.preventDefault();
              setSelected(null);
            }}
          >
            {selected && (
              <>
                <header className="aidant-report-dialog-heading">
                  <div>
                    <p className="aidant-report-dialog-eyebrow">
                      COMPTE-RENDU DE CONSULTATION
                    </p>
                    <h2 id="report-title">
                      {selected.senior?.full_name ?? "Votre proche"}
                    </h2>
                    <p className="aidant-report-dialog-date">
                      Consultation du{" "}
                      {new Intl.DateTimeFormat("fr-FR", {
                        dateStyle: "long",
                        timeZone: "Africa/Dakar",
                      }).format(new Date(selected.created_at))}
                    </p>
                  </div>
                  <button
                    type="button"
                    className="admin-user-dialog-close"
                    aria-label="Fermer le compte-rendu"
                    onClick={() => setSelected(null)}
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                </header>
                <div className="aidant-report-dialog-notice">
                  Informations transmises par le médecin pour le suivi de votre
                  proche.
                </div>
                <dl className="aidant-report-sections">
                  {Object.entries(selected.content_sections ?? {}).map(
                    ([key, value]) => {
                      const content = displayContent(value);
                      if (!content) return null;
                      return (
                        <div
                          className={`aidant-report-section${key === "niveau_alerte" ? " alert" : ""}${key === "suivi_prochain_rdv" ? " next-appointment" : ""}${key === "evaluation_geriatrique" ? " geriatric" : ""}`}
                          key={key}
                        >
                          <dt>{sectionLabels[key] ?? key}</dt>
                          <dd>{content}</dd>
                        </div>
                      );
                    },
                  )}
                  {!Object.values(selected.content_sections ?? {}).some(
                    (value) => displayContent(value),
                  ) && (
                    <p className="portal-muted">
                      Aucune information détaillée n’a été renseignée pour ce
                      compte-rendu.
                    </p>
                  )}
                </dl>
                <footer className="aidant-report-dialog-footer">
                  <p>
                    Pour votre confidentialité, consultez ces informations
                    uniquement dans votre espace sécurisé.
                  </p>
                  <button
                    type="button"
                    className="portal-button primary"
                    onClick={() => setSelected(null)}
                  >
                    Fermer
                  </button>
                </footer>
              </>
            )}
          </dialog>
        </PortalShell>
      )}
    </PortalAccess>
  );
}
