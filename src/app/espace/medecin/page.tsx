"use client";

import {
  PortalAccess,
  usePortalProfile,
} from "@/components/portal/portal-session";
import { PortalShell } from "@/components/portal/portal-shell";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { CalendarDays } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

type Appointment = {
  id: string;
  scheduled_at: string | null;
  status: string;
  motif: string | null;
  senior: { id: string; full_name: string } | null;
};

type Patient = {
  id: string;
  full_name: string;
};

export default function MedecinDashboardPage() {
  const profileState = usePortalProfile();
  const profile = profileState.status === "ready" ? profileState.profile : null;
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    setError("");
    const client = getSupabaseBrowserClient();
    const [appointmentsResult, patientsResult] = await Promise.all([
      client
        .from("appointments")
        .select(
          "id, scheduled_at, status, motif, senior:seniors(id, full_name)",
        )
        .eq("doctor_id", profile.id)
        .neq("status", "annule")
        .order("scheduled_at", { ascending: true }),
      client
        .from("seniors")
        .select("id, full_name")
        .eq("primary_doctor_id", profile.id)
        .order("full_name"),
    ]);

    if (appointmentsResult.error || patientsResult.error) {
      const issue = appointmentsResult.error ?? patientsResult.error;
      console.error("Could not load doctor dashboard:", issue?.code);
      setError("Impossible de charger vos rendez-vous et patients.");
    } else {
      setAppointments(
        (appointmentsResult.data ?? []).map(
          (appointment): Appointment => ({
            ...appointment,
            senior: Array.isArray(appointment.senior)
              ? (appointment.senior[0] ?? null)
              : appointment.senior,
          }),
        ),
      );
      setPatients(patientsResult.data ?? []);
    }
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  return (
    <PortalAccess requiredRole="medecin">
      {profile && (
        <PortalShell
          appRole="medecin"
          email={profile.email}
          title="Espace médecin"
          activeHref="/espace/medecin"
          hideNavigation
          className="doctor-dashboard-shell"
        >
          <div className="doctor-dashboard-heading">
            <div>
              <p className="portal-eyebrow">TABLEAU DE BORD</p>
              <h1>Espace médecin</h1>
            </div>
            <Link
              className="portal-button doctor-availability-action"
              href="/espace/medecin/disponibilites"
            >
              <CalendarDays size={18} aria-hidden="true" />
              Mes disponibilités
            </Link>
          </div>
          {error && (
            <p className="portal-error" role="alert">
              {error}
            </p>
          )}
          <section className="portal-card pad doctor-appointments-summary">
            <h2>Rendez-vous à venir</h2>
            <strong>
              {loading
                ? "…"
                : appointments.filter((item) => item.status === "a_venir")
                    .length}
            </strong>
            <p className="portal-muted">
              {appointments.length
                ? "Consultez les visites qui vous sont assignées."
                : "Aucun rendez-vous planifié. Les demandes des aidants apparaîtront ici."}
            </p>
          </section>

          {!loading && appointments.length > 0 && (
            <section className="portal-section">
              <header>
                <h2>Mes rendez-vous</h2>
              </header>
              <div className="portal-card portal-table-wrap">
                <table className="portal-table">
                  <thead>
                    <tr>
                      <th>Date et heure</th>
                      <th>Patient</th>
                      <th>Motif</th>
                      <th>Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {appointments.map((appointment) => (
                      <tr key={appointment.id}>
                        <td>
                          {appointment.scheduled_at
                            ? new Intl.DateTimeFormat("fr-FR", {
                                dateStyle: "medium",
                                timeStyle: "short",
                                timeZone: "Africa/Dakar",
                              }).format(new Date(appointment.scheduled_at))
                            : "À planifier"}
                        </td>
                        <td>{appointment.senior?.full_name ?? "Patient"}</td>
                        <td>{appointment.motif || "—"}</td>
                        <td>{appointment.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <section className="portal-section">
            <header>
              <h2>Mes patients</h2>
            </header>
            {loading ? (
              <p className="portal-muted">Chargement…</p>
            ) : patients.length === 0 ? (
              <p className="portal-muted">
                Aucun patient assigné pour le moment.
              </p>
            ) : (
              <div className="doctor-patients-grid">
                {patients.map((patient) => (
                  <Link
                    key={patient.id}
                    href={`/espace/medecin/patient/${patient.id}`}
                    className="portal-card doctor-patient-card"
                  >
                    <strong>{patient.full_name}</strong>
                    <span>Ouvrir le dossier patient</span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </PortalShell>
      )}
    </PortalAccess>
  );
}
