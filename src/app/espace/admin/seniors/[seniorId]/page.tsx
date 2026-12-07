"use client";

import {
  PortalAccess,
  usePortalProfile,
} from "@/components/portal/portal-session";
import { PortalShell } from "@/components/portal/portal-shell";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";

type DoctorOption = {
  id: string;
  full_name: string | null;
  email: string;
};

type SeniorDetails = {
  id: string;
  full_name: string;
  dob: string | null;
  consent_status: string;
  aidant_name: string | null;
  primary_doctor_id: string | null;
  primary_doctor_name: string | null;
};

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function relatedFullName(
  value: { full_name: string | null } | { full_name: string | null }[] | null,
) {
  const related = Array.isArray(value) ? (value[0] ?? null) : value;
  return related?.full_name ?? null;
}

export default function AdminSeniorDetailPage() {
  const { seniorId } = useParams<{ seniorId: string }>();
  const profileState = usePortalProfile();
  const profile = profileState.status === "ready" ? profileState.profile : null;
  const [senior, setSenior] = useState<SeniorDetails | null>(null);
  const [doctors, setDoctors] = useState<DoctorOption[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [notes, setNotes] = useState("");
  const [notesLoaded, setNotesLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [savingDoctor, setSavingDoctor] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const client = useMemo(() => getSupabaseBrowserClient(), []);

  const loadSenior = useCallback(async () => {
    if (!profile) return;

    setLoading(true);
    setError("");
    setSuccess("");
    setSenior(null);
    setDoctors([]);
    setNotes("");
    setNotesLoaded(false);
    if (!isUuid(seniorId)) {
      setError("Ce dossier senior est introuvable.");
      setLoading(false);
      return;
    }

    const [seniorResult, doctorsResult] = await Promise.all([
      client
        .from("seniors")
        .select(
          "id, full_name, dob, consent_status, primary_doctor_id, primary_doctor_name, aidant:profiles!seniors_aidant_id_fkey(full_name)",
        )
        .eq("id", seniorId)
        .maybeSingle(),
      client
        .from("profiles")
        .select("id, full_name, email")
        .eq("role", "medecin")
        .order("full_name"),
    ]);

    const queryError = seniorResult.error ?? doctorsResult.error;
    if (queryError) {
      console.error("Could not load admin senior detail:", queryError.code);
      setError("Impossible de charger le dossier senior.");
    } else if (!seniorResult.data) {
      setError("Ce dossier senior est introuvable.");
    } else {
      const data = seniorResult.data;
      setSenior({
        id: data.id,
        full_name: data.full_name,
        dob: data.dob,
        consent_status: data.consent_status,
        aidant_name: relatedFullName(data.aidant),
        primary_doctor_id: data.primary_doctor_id,
        primary_doctor_name: data.primary_doctor_name,
      });
      setDoctors(doctorsResult.data ?? []);
      setSelectedDoctorId(data.primary_doctor_id ?? "");

      if (data.consent_status === "obtenu") {
        const { data: notesData, error: notesError } = await client
          .from("seniors")
          .select("notes_medicales")
          .eq("id", seniorId)
          .maybeSingle();
        if (notesError) {
          console.error(
            "Could not load consented senior notes:",
            notesError.code,
          );
          setError("Impossible de charger les notes médicales.");
        } else {
          setNotes(notesData?.notes_medicales ?? "");
          setNotesLoaded(true);
        }
      } else {
        setNotes("");
      }
    }
    setLoading(false);
  }, [client, profile, seniorId]);

  useEffect(() => {
    void loadSenior();
  }, [loadSenior]);

  async function changeDoctor() {
    if (!senior || !selectedDoctorId) {
      setError("Sélectionnez un médecin avant de l’assigner.");
      return;
    }
    await saveDoctorAssignment(selectedDoctorId);
  }

  async function unassignDoctor() {
    if (!senior?.primary_doctor_id) return;
    await saveDoctorAssignment(null);
  }

  async function saveDoctorAssignment(doctorId: string | null) {
    if (!senior) return;
    setSavingDoctor(true);
    setError("");
    setSuccess("");

    const doctor = doctors.find((item) => item.id === doctorId);
    const { error: updateError } = await client
      .from("seniors")
      .update({
        primary_doctor_id: doctorId,
        primary_doctor_name: doctor?.full_name ?? null,
      })
      .eq("id", senior.id);

    if (updateError) {
      console.error(
        "Could not update senior primary doctor:",
        updateError.code,
      );
      setError("Le médecin primaire n’a pas pu être modifié.");
    } else {
      setSenior((current) =>
        current
          ? {
              ...current,
              primary_doctor_id: doctorId,
              primary_doctor_name: doctor?.full_name ?? null,
            }
          : current,
      );
      setSelectedDoctorId(doctorId ?? "");
      setSuccess(
        doctorId
          ? "Médecin primaire mis à jour."
          : "Médecin primaire désassigné.",
      );
    }
    setSavingDoctor(false);
  }

  async function saveNotes(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!senior || !notesLoaded || senior.consent_status !== "obtenu") return;

    setSavingNotes(true);
    setError("");
    setSuccess("");
    const { error: updateError } = await client
      .from("seniors")
      .update({ notes_medicales: notes.trim() || null })
      .eq("id", senior.id);

    if (updateError) {
      console.error("Could not save admin senior notes:", updateError.code);
      setError("Les notes médicales n’ont pas pu être enregistrées.");
    } else {
      setSuccess("Notes enregistrées.");
    }
    setSavingNotes(false);
  }

  const assignedDoctor = doctors.find(
    (doctor) => doctor.id === senior?.primary_doctor_id,
  );
  const currentDoctor =
    senior?.primary_doctor_name ||
    assignedDoctor?.full_name ||
    assignedDoctor?.email ||
    "—";

  return (
    <PortalAccess requiredRole="admin">
      {profile && (
        <PortalShell
          appRole="admin"
          email={profile.email}
          title=""
          eyebrow=""
          activeHref=""
          narrow
          hideNavigation
        >
          <div className="admin-senior-detail">
            {loading ? (
              <p className="portal-muted">Chargement du dossier…</p>
            ) : senior ? (
              <>
                <Link
                  className="admin-senior-back-link"
                  href="/espace/admin?view=seniors"
                >
                  <span aria-hidden="true">←</span> Retour aux seniors
                </Link>
                <header className="admin-senior-detail-heading">
                  <p className="portal-eyebrow">PERSONNE CONCERNÉE</p>
                  <div className="admin-senior-detail-title">
                    <h1>{senior.full_name}</h1>
                    <span
                      className="admin-consent-badge"
                      data-status={senior.consent_status}
                    >
                      {senior.consent_status === "obtenu"
                        ? "obtenu"
                        : "en attente"}
                    </span>
                  </div>
                  <p className="admin-senior-detail-summary">
                    {senior.dob
                      ? `Né(e) le ${new Intl.DateTimeFormat("fr-FR").format(new Date(`${senior.dob}T12:00:00`))}`
                      : "Date de naissance non renseignée"}
                    {" · Aidant : "}
                    {senior.aidant_name || "—"}
                  </p>
                </header>

                {error && (
                  <p className="portal-error" role="alert">
                    {error}
                  </p>
                )}
                {success && (
                  <output className="portal-success">{success}</output>
                )}

                <div className="admin-senior-detail-grid">
                  <section className="portal-card pad admin-senior-detail-card">
                    <h2>Médecin primaire</h2>
                    <label
                      className="admin-senior-detail-label"
                      htmlFor="admin-senior-doctor"
                    >
                      Médecin
                    </label>
                    <select
                      id="admin-senior-doctor"
                      value={selectedDoctorId}
                      onChange={(event) =>
                        setSelectedDoctorId(event.target.value)
                      }
                      disabled={savingDoctor}
                    >
                      <option value="">Choisir un médecin</option>
                      {doctors.map((doctor) => (
                        <option key={doctor.id} value={doctor.id}>
                          {doctor.full_name || doctor.email}
                        </option>
                      ))}
                    </select>
                    <div className="admin-senior-doctor-actions">
                      <button
                        type="button"
                        className="portal-button gold"
                        onClick={() => void changeDoctor()}
                        disabled={savingDoctor}
                      >
                        {savingDoctor
                          ? "Enregistrement…"
                          : "Changer le médecin"}
                      </button>
                      <button
                        type="button"
                        className="portal-button danger"
                        onClick={() => void unassignDoctor()}
                        disabled={savingDoctor || !senior.primary_doctor_id}
                      >
                        Désassigner
                      </button>
                    </div>
                    <p className="portal-muted admin-senior-current-doctor">
                      Actuel : {currentDoctor}
                    </p>
                  </section>

                  <section className="portal-card pad admin-senior-detail-card">
                    <h2>Notes médicales</h2>
                    {senior.consent_status === "obtenu" ? (
                      notesLoaded ? (
                        <form
                          className="admin-senior-notes-form"
                          onSubmit={saveNotes}
                        >
                          <textarea
                            aria-label="Notes médicales"
                            placeholder="Antécédents, pathologies, remarques…"
                            value={notes}
                            onChange={(event) => setNotes(event.target.value)}
                            disabled={savingNotes}
                          />
                          <button
                            type="submit"
                            className="portal-button"
                            disabled={savingNotes}
                          >
                            {savingNotes
                              ? "Enregistrement…"
                              : "Enregistrer les notes"}
                          </button>
                        </form>
                      ) : (
                        <p className="portal-muted">
                          Les notes médicales ne sont pas disponibles.
                        </p>
                      )
                    ) : (
                      <p className="portal-muted">
                        Les notes médicales seront disponibles après obtention
                        du consentement.
                      </p>
                    )}
                  </section>
                </div>
              </>
            ) : (
              <>
                <Link
                  className="admin-senior-back-link"
                  href="/espace/admin?view=seniors"
                >
                  <span aria-hidden="true">←</span> Retour aux seniors
                </Link>
                <p className="portal-error" role="alert">
                  {error || "Ce dossier senior est introuvable."}
                </p>
              </>
            )}
          </div>
        </PortalShell>
      )}
    </PortalAccess>
  );
}
