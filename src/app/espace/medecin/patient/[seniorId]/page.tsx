"use client";

import { DateField } from "@/components/portal/date-field";
import {
  PortalAccess,
  usePortalProfile,
} from "@/components/portal/portal-session";
import { PortalShell } from "@/components/portal/portal-shell";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { ArrowLeft, ClipboardPlus } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";

type Senior = {
  id: string;
  full_name: string;
  dob: string | null;
  address: string | null;
  phone: string | null;
  email: string | null;
  consent_status: string;
};

type Consultation = {
  id: string;
  date_soin: string | null;
  status: string;
  created_at: string;
};

const checklistOptions: Record<string, string[]> = {
  mobilite: ["Autonome", "Aide technique", "Aide humaine", "Alité"],
  nutrition: ["Normale", "Perte d’appétit", "Perte de poids", "Déshydratation"],
  cognition: [
    "Orienté(e)",
    "Troubles de mémoire",
    "Désorientation",
    "Confusion",
  ],
  vision_audition: ["Vision diminuée", "Audition diminuée", "Appareillage"],
};

const checklistLabels: Record<string, string> = {
  mobilite: "Mobilité",
  nutrition: "Nutrition",
  cognition: "Cognition",
  vision_audition: "Vision et audition",
};

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export default function DoctorPatientPage() {
  const params = useParams<{ seniorId: string }>();
  const seniorId = params.seniorId;
  const profileState = usePortalProfile();
  const profile = profileState.status === "ready" ? profileState.profile : null;
  const [senior, setSenior] = useState<Senior | null>(null);
  const [consultations, setConsultations] = useState<Consultation[]>([]);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingNotes, setSavingNotes] = useState(false);
  const [creating, setCreating] = useState(false);
  const [validating, setValidating] = useState(false);
  const [draftId, setDraftId] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadPatient = useCallback(async () => {
    if (!profile || !isUuid(seniorId)) return;
    setLoading(true);
    setError("");
    const client = getSupabaseBrowserClient();
    const seniorResult = await client
      .from("seniors")
      .select("id, full_name, dob, address, phone, email, consent_status")
      .eq("id", seniorId)
      .eq("primary_doctor_id", profile.id)
      .maybeSingle();

    if (seniorResult.error) {
      console.error("Could not load patient file:", seniorResult.error.code);
      setError("Impossible de charger le dossier patient.");
    } else if (!seniorResult.data) {
      setError("Ce patient n’existe pas ou ne vous est pas assigné.");
    } else {
      setSenior(seniorResult.data);
      if (seniorResult.data.consent_status === "obtenu") {
        const [notesResult, consultationsResult] = await Promise.all([
          client
            .from("seniors")
            .select("notes_medicales")
            .eq("id", seniorId)
            .eq("primary_doctor_id", profile.id)
            .maybeSingle(),
          client
            .from("consultations")
            .select("id, date_soin, status, created_at")
            .eq("senior_id", seniorId)
            .eq("doctor_id", profile.id)
            .order("created_at", { ascending: false }),
        ]);
        if (notesResult.error || consultationsResult.error) {
          const issue = notesResult.error ?? consultationsResult.error;
          console.error("Could not load consented medical data:", issue?.code);
          setError("Impossible de charger les données médicales autorisées.");
        } else {
          setNotes(notesResult.data?.notes_medicales ?? "");
          setConsultations(consultationsResult.data ?? []);
        }
      } else {
        setNotes("");
        setConsultations([]);
      }
    }
    setLoading(false);
  }, [profile, seniorId]);

  useEffect(() => {
    void loadPatient();
  }, [loadPatient]);

  async function saveNotes(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSavingNotes(true);
    setError("");
    setSuccess("");
    const { error: updateError } = await getSupabaseBrowserClient()
      .from("seniors")
      .update({ notes_medicales: notes.trim() || null })
      .eq("id", seniorId)
      .eq("primary_doctor_id", profile?.id);

    if (updateError) {
      console.error("Could not save patient notes:", updateError.code);
      setError("Les notes médicales n’ont pas pu être enregistrées.");
    } else {
      setSuccess("Notes enregistrées.");
    }
    setSavingNotes(false);
  }

  async function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile || !senior) return;
    const form = event.currentTarget;
    const values = new FormData(form);
    const arrayValue = (name: string) => values.getAll(name).map(String);
    setCreating(true);
    setError("");
    setSuccess("");

    const { data, error: insertError } = await getSupabaseBrowserClient()
      .from("consultations")
      .insert({
        senior_id: senior.id,
        doctor_id: profile.id,
        date_soin: String(values.get("date_soin") ?? "") || null,
        professionnel_saisi:
          String(values.get("professionnel_saisi") ?? "").trim() || null,
        senior_phone: String(values.get("senior_phone") ?? "").trim() || null,
        senior_name: String(values.get("senior_name") ?? "").trim() || null,
        age: String(values.get("age") ?? "").trim() || null,
        address: String(values.get("address") ?? "").trim() || null,
        aidant_name: String(values.get("aidant_name") ?? "").trim() || null,
        antecedents: String(values.get("antecedents") ?? "").trim() || null,
        plaintes: String(values.get("plaintes") ?? "").trim() || null,
        evaluation_clinique:
          String(values.get("evaluation_clinique") ?? "").trim() || null,
        mobilite: arrayValue("mobilite"),
        nutrition: arrayValue("nutrition"),
        cognition: arrayValue("cognition"),
        psychologie: String(values.get("psychologie") ?? "").trim() || null,
        vision_audition: arrayValue("vision_audition"),
        diagnostiques: String(values.get("diagnostiques") ?? "").trim() || null,
        analyse_paraclinique:
          String(values.get("analyse_paraclinique") ?? "").trim() || null,
        recommandations:
          String(values.get("recommandations") ?? "").trim() || null,
        suivi_prochain_rdv:
          String(values.get("suivi_prochain_rdv") ?? "") || null,
        niveau_alerte: String(values.get("niveau_alerte") ?? "") || null,
        status: "draft",
      })
      .select("id")
      .single();

    if (insertError || !data) {
      console.error("Could not save consultation draft:", insertError?.code);
      setError("La consultation n’a pas pu être enregistrée.");
    } else {
      setDraftId(data.id);
      setShowForm(false);
      setSuccess("Brouillon de consultation enregistré.");
      await loadPatient();
    }
    setCreating(false);
  }

  async function validateConsultation(id: string) {
    if (
      !window.confirm(
        "Valider le compte-rendu et débiter 1 crédit aidant ? Cette opération ne peut pas être annulée.",
      )
    )
      return;
    setValidating(true);
    setError("");
    setSuccess("");
    const { error: validationError } = await getSupabaseBrowserClient().rpc(
      "validate_consultation",
      { p_consultation_id: id },
    );
    if (validationError) {
      console.error("Could not validate consultation:", validationError.code);
      setError(
        "La validation a échoué. Aucun compte-rendu ni débit ne doit être considéré comme effectué.",
      );
    } else {
      setDraftId("");
      setSuccess(
        "Consultation validée. Le compte-rendu a été créé et le crédit débité.",
      );
      await loadPatient();
    }
    setValidating(false);
  }

  return (
    <PortalAccess requiredRole="medecin">
      {profile && (
        <PortalShell
          appRole="medecin"
          email={profile.email}
          title={senior?.full_name ?? "Dossier patient"}
          eyebrow="DOSSIER PATIENT"
          activeHref="/espace/medecin"
          hideNavigation
          narrow
          className="doctor-patient-shell"
        >
          <Link className="doctor-return-link" href="/espace/medecin">
            <ArrowLeft size={16} aria-hidden="true" />
            Retour au tableau de bord
          </Link>
          {loading && <p className="portal-muted">Chargement du dossier…</p>}
          {error && (
            <p className="portal-error" role="alert">
              {error}
            </p>
          )}
          {success && <output className="portal-success">{success}</output>}
          {senior && (
            <>
              <header className="doctor-patient-heading">
                <div>
                  <p className="portal-eyebrow">DOSSIER PATIENT</p>
                  <h1>{senior.full_name}</h1>
                  <p className="portal-muted">
                    {senior.dob
                      ? `Né(e) le ${new Intl.DateTimeFormat("fr-FR").format(new Date(`${senior.dob}T12:00:00`))}`
                      : "Date de naissance non renseignée"}
                  </p>
                </div>
                <button
                  type="button"
                  className="portal-button gold doctor-start-consultation"
                  disabled={senior.consent_status !== "obtenu"}
                  onClick={() => {
                    setShowForm((value) => !value);
                    setError("");
                    setSuccess("");
                  }}
                >
                  <ClipboardPlus size={18} aria-hidden="true" />
                  {showForm ? "Fermer" : "Saisir une consultation"}
                </button>
              </header>
              {senior.consent_status !== "obtenu" && (
                <p className="portal-warning">
                  Consentement à vérifier avant toute visite ou saisie de
                  données médicales.
                </p>
              )}

              {showForm && (
                <ConsultationForm
                  senior={senior}
                  submitting={creating}
                  onSubmit={saveDraft}
                  onCancel={() => setShowForm(false)}
                />
              )}

              {draftId && (
                <section className="portal-card pad portal-section">
                  <h2>Brouillon enregistré</h2>
                  <p className="portal-muted">
                    La validation génère le compte-rendu et débite 1 crédit en
                    une seule opération.
                  </p>
                  <button
                    type="button"
                    className="portal-button gold"
                    disabled={validating}
                    onClick={() => void validateConsultation(draftId)}
                  >
                    {validating
                      ? "Validation…"
                      : "Valider et générer le compte-rendu"}
                  </button>
                </section>
              )}

              {senior.consent_status === "obtenu" && (
                <>
                  <section className="portal-card pad doctor-medical-notes">
                    <h2>Notes médicales</h2>
                    <form
                      onSubmit={saveNotes}
                      className="portal-form doctor-medical-notes-form"
                    >
                      <textarea
                        id="medical-notes"
                        aria-label="Antécédents, traitements en cours, observations"
                        placeholder="Antécédents, traitements en cours, observations..."
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                        maxLength={10000}
                      />
                      <button
                        className="portal-button"
                        type="submit"
                        disabled={savingNotes}
                      >
                        {savingNotes ? "Enregistrement…" : "Enregistrer"}
                      </button>
                    </form>
                  </section>

                  <section className="portal-section">
                    <header>
                      <h2>Consultations</h2>
                    </header>
                    <div className="portal-card portal-table-wrap">
                      <table className="portal-table">
                        <thead>
                          <tr>
                            <th>Date du soin</th>
                            <th>État</th>
                            <th>Enregistrée le</th>
                          </tr>
                        </thead>
                        <tbody>
                          {consultations.map((item) => (
                            <tr key={item.id}>
                              <td>
                                {item.date_soin
                                  ? new Intl.DateTimeFormat("fr-FR").format(
                                      new Date(`${item.date_soin}T12:00:00`),
                                    )
                                  : "—"}
                              </td>
                              <td>
                                {item.status === "valide"
                                  ? "Validée"
                                  : "Brouillon"}
                              </td>
                              <td>
                                {new Intl.DateTimeFormat("fr-FR", {
                                  dateStyle: "short",
                                }).format(new Date(item.created_at))}
                              </td>
                            </tr>
                          ))}
                          {!consultations.length && (
                            <tr>
                              <td className="portal-empty" colSpan={3}>
                                Aucune consultation saisie.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </section>
                </>
              )}
            </>
          )}
        </PortalShell>
      )}
    </PortalAccess>
  );
}

function ConsultationForm({
  senior,
  submitting,
  onSubmit,
  onCancel,
}: {
  senior: Senior;
  submitting: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}) {
  return (
    <section className="portal-card pad portal-section consultation-card">
      <header className="consultation-form-heading">
        <h2>Nouvelle consultation gériatrique</h2>
        <p className="portal-muted">
          Complétez les sections dans l’ordre. Vous pourrez enregistrer un
          brouillon avant de valider la visite.
        </p>
      </header>
      <p className="portal-warning">
        Vérifiez les informations avant l’enregistrement. La validation génère
        le compte-rendu et débite un crédit.
      </p>
      <form className="portal-form consultation-form" onSubmit={onSubmit}>
        <fieldset className="consultation-form-section">
          <legend>1. Informations</legend>
          <div className="consultation-fields-grid">
            <DateField
              id="consult-date-soin"
              name="date_soin"
              label="Date du soin"
              required
              hint="Saisissez l’année, puis choisissez le mois et le jour."
            />
            <Field
              label="Professionnel ayant saisi"
              name="professionnel_saisi"
            />
            <Field
              label="Prénom et nom du senior"
              name="senior_name"
              defaultValue={senior.full_name}
            />
            <Field label="Âge" name="age" type="number" />
            <Field
              label="Téléphone du bénéficiaire"
              name="senior_phone"
              defaultValue={senior.phone ?? ""}
            />
            <Field label="Nom de l’aidant" name="aidant_name" />
            <Field
              label="Adresse"
              name="address"
              defaultValue={senior.address ?? ""}
              fullWidth
            />
          </div>
        </fieldset>

        <fieldset className="consultation-form-section">
          <legend>2. Évaluation clinique</legend>
          <div className="consultation-fields-grid single">
            <Field label="Antécédents" name="antecedents" multiline />
            <Field label="Plaintes" name="plaintes" multiline />
            <Field
              label="Évaluation clinique"
              name="evaluation_clinique"
              multiline
            />
          </div>
        </fieldset>

        <fieldset className="consultation-form-section">
          <legend>3. Évaluation gériatrique</legend>
          <div className="consultation-checklist-grid">
            {Object.entries(checklistOptions).map(([field, options]) => (
              <fieldset className="consultation-checklist" key={field}>
                <legend>{checklistLabels[field]}</legend>
                <div className="consultation-checklist-options">
                  {options.map((option) => (
                    <label key={option}>
                      <input type="checkbox" name={field} value={option} />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
          <div className="consultation-fields-grid single consultation-psychology">
            <Field
              label="Psychologie : tristesse / anxiété"
              name="psychologie"
              multiline
            />
          </div>
        </fieldset>

        <fieldset className="consultation-form-section">
          <legend>4. Conclusion</legend>
          <div className="consultation-fields-grid single">
            <Field label="Diagnostics" name="diagnostiques" multiline />
            <Field
              label="Analyse paraclinique"
              name="analyse_paraclinique"
              multiline
            />
            <Field label="Recommandations" name="recommandations" multiline />
            <DateField
              id="consult-next-appointment"
              label="Suivi — prochain rendez-vous"
              name="suivi_prochain_rdv"
              hint="Saisissez l’année, puis choisissez le mois et le jour."
            />
            <div className="portal-field">
              <label htmlFor="consult-alert">Niveau d’alerte</label>
              <select
                id="consult-alert"
                name="niveau_alerte"
                defaultValue="vert"
                required
              >
                <option value="vert">Vert</option>
                <option value="orange">Orange</option>
                <option value="rouge">Rouge</option>
              </select>
            </div>
          </div>
        </fieldset>

        <div className="consultation-actions">
          <button
            type="submit"
            className="portal-button gold"
            disabled={submitting}
          >
            {submitting ? "Enregistrement…" : "Enregistrer le brouillon"}
          </button>
          <button type="button" className="portal-button" onClick={onCancel}>
            Annuler
          </button>
        </div>
      </form>
    </section>
  );
}

function Field({
  label,
  name,
  type = "text",
  defaultValue,
  multiline = false,
  required = false,
  fullWidth = false,
}: {
  label: string;
  name: string;
  type?: string;
  defaultValue?: string;
  multiline?: boolean;
  required?: boolean;
  fullWidth?: boolean;
}) {
  return (
    <div className={`portal-field${fullWidth ? " full" : ""}`}>
      <label htmlFor={`consult-${name}`}>
        {label}
        {required ? " *" : ""}
      </label>
      {multiline ? (
        <textarea
          id={`consult-${name}`}
          name={name}
          defaultValue={defaultValue}
          maxLength={5000}
        />
      ) : (
        <input
          id={`consult-${name}`}
          name={name}
          type={type}
          defaultValue={defaultValue}
          maxLength={1000}
          required={required}
        />
      )}
    </div>
  );
}
