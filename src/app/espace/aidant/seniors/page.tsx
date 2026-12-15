"use client";

import { DateField } from "@/components/portal/date-field";
import {
  PortalAccess,
  usePortalProfile,
} from "@/components/portal/portal-session";
import { PortalShell } from "@/components/portal/portal-shell";
import {
  SENIOR_CONSENT_ATTESTATION,
  SENIOR_CONSENT_PROOF_NOTE,
  SENIOR_CONSENT_TEXT,
  SENIOR_CONSENT_VERSION,
} from "@/lib/senior-consent";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

type Senior = {
  id: string;
  full_name: string;
  dob: string | null;
  phone: string | null;
  address: string | null;
  email: string | null;
  consent_status: string;
  primary_doctor_name: string | null;
};

const SENEGAL_PHONE_PATTERN = /^[37]\d{8}$/;

export default function AidantSeniorsPage() {
  const profileState = usePortalProfile();
  const profile = profileState.status === "ready" ? profileState.profile : null;
  const [seniors, setSeniors] = useState<Senior[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [phoneError, setPhoneError] = useState("");
  const formDialogRef = useRef<HTMLDialogElement>(null);

  const loadSeniors = useCallback(async () => {
    if (!profile) return;
    setLoading(true);
    setError("");
    const { data, error: queryError } = await getSupabaseBrowserClient()
      .from("seniors")
      .select(
        "id, full_name, dob, phone, address, email, consent_status, primary_doctor_name",
      )
      .eq("aidant_id", profile.id)
      .order("created_at", { ascending: false });

    if (queryError) {
      console.error("Could not load family seniors:", queryError.code);
      setError("Impossible de charger les fiches de vos proches.");
    } else {
      setSeniors(data ?? []);
    }
    setLoading(false);
  }, [profile]);

  useEffect(() => {
    void loadSeniors();
  }, [loadSeniors]);

  useEffect(() => {
    const dialog = formDialogRef.current;
    if (showForm && dialog && !dialog.open) dialog.showModal();
  }, [showForm]);

  function resetPhone() {
    setPhoneNumber("");
    setPhoneError("");
  }

  async function createSenior(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!profile) return;
    const form = event.currentTarget;
    const formData = new FormData(form);
    const fullName = String(formData.get("full_name") ?? "").trim();
    const dob = String(formData.get("dob") ?? "") || null;
    if (phoneError) return;
    if (phoneNumber && !SENEGAL_PHONE_PATTERN.test(phoneNumber)) {
      setPhoneError(
        "Entrez un numéro sénégalais valide de 9 chiffres, commençant par 3 ou 7.",
      );
      return;
    }
    const phone = phoneNumber ? `+221${phoneNumber}` : null;
    const address = String(formData.get("address") ?? "").trim() || null;
    const email =
      String(formData.get("email") ?? "")
        .trim()
        .toLowerCase() || null;
    const consent = formData.get("consent") === "on";
    if (!consent) {
      setError(
        "L’attestation de consentement est obligatoire pour créer la fiche.",
      );
      return;
    }

    setSubmitting(true);
    setError("");
    setSuccess("");

    const client = getSupabaseBrowserClient();
    const { data: senior, error: insertError } = await client
      .from("seniors")
      .insert({
        full_name: fullName,
        dob,
        phone,
        address,
        email,
        aidant_id: profile.id,
        created_by: profile.id,
        consent_status: "attente",
      })
      .select("id")
      .single();

    if (insertError || !senior) {
      console.error("Could not create senior record:", insertError?.code);
      setError(
        "La fiche n’a pas pu être créée. Vérifiez les champs et réessayez.",
      );
      setSubmitting(false);
      return;
    }

    const { error: consentError } = await client.from("consents").insert({
      senior_id: senior.id,
      aidant_id: profile.id,
      attested: true,
      disclaimer_version: SENIOR_CONSENT_VERSION,
    });

    if (consentError) {
      console.error("Could not save consent record:", consentError.code);
      setError(
        "La fiche est créée mais l’attestation n’a pas été enregistrée. Elle reste en attente de consentement ; contactez l’équipe avant toute visite.",
      );
      form.reset();
      resetPhone();
      setShowForm(false);
      await loadSeniors();
      setSubmitting(false);
      return;
    }

    const { error: statusError } = await client
      .from("seniors")
      .update({ consent_status: "obtenu" })
      .eq("id", senior.id)
      .eq("aidant_id", profile.id);

    if (statusError) {
      console.error("Could not update consent status:", statusError.code);
      setError(
        "L’attestation est enregistrée, mais l’état du consentement n’a pas pu être actualisé. Rechargez la page pour vérifier.",
      );
    } else {
      setSuccess(
        "La fiche du proche et son attestation ont bien été enregistrées.",
      );
    }

    form.reset();
    resetPhone();
    setShowForm(false);
    await loadSeniors();
    setSubmitting(false);
  }

  return (
    <PortalAccess requiredRole="aidant">
      {profile && (
        <PortalShell
          appRole="aidant"
          email={profile.email}
          title="Mes seniors"
          eyebrow="PERSONNES CONCERNÉES"
          activeHref="/espace/aidant/seniors"
          headerAction={
            <button
              type="button"
              className="portal-button gold"
              onClick={() => {
                setError("");
                setSuccess("");
                setShowForm(true);
              }}
            >
              + Ajouter un senior
            </button>
          }
        >
          {error && !showForm && (
            <p className="portal-error" role="alert">
              {error}
            </p>
          )}
          {success && <output className="portal-success">{success}</output>}

          {showForm && (
            <dialog
              ref={formDialogRef}
              className="portal-card pad aidant-senior-dialog"
              aria-labelledby="senior-form-title"
              onCancel={(event) => {
                event.preventDefault();
                if (!submitting) {
                  setShowForm(false);
                  setError("");
                  resetPhone();
                }
              }}
            >
              <header className="aidant-senior-dialog-heading">
                <h2 id="senior-form-title">Ajouter un senior</h2>
                <button
                  type="button"
                  className="admin-user-dialog-close"
                  aria-label="Fermer"
                  disabled={submitting}
                  onClick={() => {
                    setShowForm(false);
                    setError("");
                    resetPhone();
                  }}
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </header>
              {error && (
                <p className="portal-error" role="alert">
                  {error}
                </p>
              )}
              <form className="portal-form" onSubmit={createSenior}>
                <div className="portal-form-grid">
                  <div className="portal-field full">
                    <label htmlFor="senior-name">Nom complet</label>
                    <input
                      id="senior-name"
                      name="full_name"
                      maxLength={120}
                      required
                    />
                  </div>
                  <DateField
                    id="senior-dob"
                    name="dob"
                    label="Date de naissance"
                    notAfterToday
                    hint="Saisissez l’année, puis choisissez le mois et le jour. Facultatif."
                  />
                  <div className="portal-field">
                    <label htmlFor="senior-phone">Téléphone</label>
                    <div className="senior-phone-input">
                      <span className="senior-phone-prefix" aria-hidden="true">
                        <span>🇸🇳</span>
                        <span>+221</span>
                      </span>
                      <input
                        id="senior-phone"
                        name="phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        maxLength={18}
                        placeholder="77 123 45 67"
                        value={phoneNumber}
                        aria-invalid={Boolean(phoneError)}
                        aria-describedby={
                          phoneError
                            ? "senior-phone-hint senior-phone-error"
                            : "senior-phone-hint"
                        }
                        onChange={(event) => {
                          const rawValue = event.target.value;
                          const compactValue = rawValue
                            .trim()
                            .replace(/[\s().-]/g, "");
                          const hasInvalidCharacters = !/^\+?\d*$/.test(
                            compactValue,
                          );
                          const digits = rawValue.replace(/\D/g, "");
                          const localDigits = digits.startsWith("00221")
                            ? digits.slice(5)
                            : digits.startsWith("221") && digits.length > 9
                              ? digits.slice(3)
                              : digits;
                          setPhoneNumber(localDigits);
                          if (hasInvalidCharacters) {
                            setPhoneError("Saisissez uniquement des chiffres.");
                          } else if (localDigits.length > 9) {
                            setPhoneError(
                              "Un numéro sénégalais comporte 9 chiffres après +221.",
                            );
                          } else {
                            setPhoneError("");
                          }
                        }}
                        onBlur={() => {
                          if (
                            phoneNumber &&
                            !SENEGAL_PHONE_PATTERN.test(phoneNumber)
                          ) {
                            setPhoneError(
                              "Entrez un numéro sénégalais valide de 9 chiffres, commençant par 3 ou 7.",
                            );
                          }
                        }}
                      />
                    </div>
                    <small id="senior-phone-hint" className="senior-phone-hint">
                      Numéro sénégalais au format +221, par exemple 77 123 45
                      67.
                    </small>
                    {phoneError && (
                      <small
                        id="senior-phone-error"
                        className="senior-phone-error"
                        role="alert"
                      >
                        {phoneError}
                      </small>
                    )}
                  </div>
                  <div className="portal-field full">
                    <label htmlFor="senior-address">Adresse</label>
                    <input id="senior-address" name="address" maxLength={400} />
                  </div>
                  <div className="portal-field full">
                    <label htmlFor="senior-email">
                      Email du senior (facultatif)
                    </label>
                    <input
                      id="senior-email"
                      name="email"
                      type="email"
                      maxLength={254}
                      placeholder="Pour recevoir les comptes-rendus par email"
                    />
                  </div>
                </div>
                <div className="portal-consent">
                  <strong>CONSENTEMENT (RGPD)</strong>
                  <p>{SENIOR_CONSENT_TEXT}</p>
                  <label>
                    <input type="checkbox" name="consent" required />
                    {SENIOR_CONSENT_ATTESTATION}
                  </label>
                  <small>{SENIOR_CONSENT_PROOF_NOTE}</small>
                </div>
                <div className="aidant-senior-dialog-actions">
                  <button
                    className="portal-button"
                    type="button"
                    disabled={submitting}
                    onClick={() => {
                      setShowForm(false);
                      setError("");
                      resetPhone();
                    }}
                  >
                    Annuler
                  </button>
                  <button
                    className="portal-button gold"
                    type="submit"
                    disabled={submitting}
                  >
                    {submitting ? "Enregistrement…" : "Créer le senior"}
                  </button>
                </div>
              </form>
            </dialog>
          )}

          <section className="portal-section">
            {loading ? (
              <p className="portal-muted">Chargement des fiches…</p>
            ) : seniors.length === 0 ? (
              <div className="portal-card portal-empty">
                Vous n’avez pas encore ajouté de proche. Utilisez « Ajouter un
                senior » pour commencer.
              </div>
            ) : (
              <div
                className="portal-grid"
                style={{
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                }}
              >
                {seniors.map((senior) => (
                  <article className="portal-card pad" key={senior.id}>
                    <h2>{senior.full_name}</h2>
                    <p className="portal-muted">
                      {senior.dob
                        ? `Né(e) le ${new Intl.DateTimeFormat("fr-FR").format(new Date(`${senior.dob}T12:00:00`))}`
                        : "Date de naissance non renseignée"}
                    </p>
                    {senior.phone && (
                      <p className="portal-muted">{senior.phone}</p>
                    )}
                    <p>
                      Consentement :{" "}
                      <strong>
                        {senior.consent_status === "obtenu"
                          ? "Enregistré"
                          : "À vérifier"}
                      </strong>
                    </p>
                    <p className="portal-muted">
                      Médecin référent :{" "}
                      {senior.primary_doctor_name || "À assigner"}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </PortalShell>
      )}
    </PortalAccess>
  );
}
