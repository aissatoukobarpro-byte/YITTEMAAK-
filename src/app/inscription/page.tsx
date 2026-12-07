"use client";

import { useForfait } from "@/components/forfait-provider";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { ArrowRight, Clock3, UserPlus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { FormEvent } from "react";

const inputClass =
  "mt-1.5 w-full rounded-[10px] border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue";

export default function InscriptionPage() {
  const { quote } = useForfait();
  const [notice, setNotice] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const values = new FormData(form);
    const fullName = String(values.get("full_name") ?? "").trim();
    const email = String(values.get("email") ?? "")
      .trim()
      .toLowerCase();
    const phone = String(values.get("phone") ?? "").trim();
    const message = String(values.get("message") ?? "").trim();

    setIsSubmitting(true);
    setNotice(null);

    try {
      const { error } = await getSupabaseBrowserClient()
        .from("aidant_requests")
        .insert({
          full_name: fullName,
          email,
          phone: phone || null,
          message: message || null,
          forfait: quote,
        });

      if (error) {
        console.error("Family access request failed:", error.code);
        setNotice({
          kind: "error",
          text: "Votre demande n’a pas pu être envoyée. Réessayez dans quelques instants.",
        });
        return;
      }

      form.reset();
      setNotice({
        kind: "success",
        text: "Votre demande a bien été enregistrée. L’équipe Yittemaak vous recontactera après examen.",
      });
    } catch {
      console.error("Family access request could not reach Supabase.");
      setNotice({
        kind: "error",
        text: "Le service est momentanément indisponible. Réessayez dans quelques instants.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <SiteHeader />
      <main className="mx-auto max-w-[1080px] px-6 py-10 sm:py-14">
        <div className="mx-auto max-w-[700px] text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-1.5 text-sm font-medium text-brand-blue">
            <UserPlus className="h-4 w-4" />
            Inscription
          </span>
          <h1 className="mt-5 font-sora text-[length:clamp(1.75rem,5vw,2.5rem)] font-extrabold leading-tight">
            Demandez votre accès Yittemaak
          </h1>
          <p className="mx-auto mt-3 max-w-[600px] text-[15px] leading-[1.6] text-slate-600">
            Laissez-nous vos coordonnées. Après validation par notre équipe,
            vous recevrez votre accès pour suivre vos proches.
          </p>
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <form
            onSubmit={submit}
            className="rounded-2xl border border-slate-100 p-6 shadow-[0_1px_3px_rgba(2,16,43,.05)] sm:p-8"
          >
            <p
              role="note"
              className="mb-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-[1.5] text-slate-700"
            >
              Vos coordonnées et votre forfait seront transmis à Yittemaak pour
              traiter cette demande. N’indiquez aucun détail médical dans le
              message.
            </p>

            <label
              htmlFor="signup-name"
              className="block text-sm font-semibold text-slate-800"
            >
              Nom complet
            </label>
            <input
              id="signup-name"
              name="full_name"
              autoComplete="name"
              maxLength={120}
              required
              className={inputClass}
            />

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="signup-email"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Email
                </label>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  required
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="signup-phone"
                  className="block text-sm font-semibold text-slate-800"
                >
                  Téléphone (optionnel)
                </label>
                <input
                  id="signup-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+33 …"
                  maxLength={40}
                  className={inputClass}
                />
              </div>
            </div>

            <label
              htmlFor="signup-message"
              className="mt-4 block text-sm font-semibold text-slate-800"
            >
              Message (optionnel)
            </label>
            <textarea
              id="signup-message"
              name="message"
              rows={4}
              maxLength={1500}
              placeholder="Ville de votre proche et type d’accompagnement souhaité…"
              className={`${inputClass} resize-y`}
            />

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-blue px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Envoi en cours…" : "Envoyer ma demande"}
              <ArrowRight className="h-4 w-4" />
            </button>
            {notice && (
              <p
                role={notice.kind === "error" ? "alert" : "status"}
                aria-live="polite"
                className={`mt-4 rounded-xl border p-4 text-sm leading-[1.5] ${
                  notice.kind === "error"
                    ? "border-red-200 bg-red-50 text-red-900"
                    : "border-green-200 bg-green-50 text-green-900"
                }`}
              >
                {notice.text}
              </p>
            )}
          </form>

          <aside className="flex flex-col gap-4">
            <div className="rounded-2xl border border-slate-100 p-6 shadow-[0_1px_3px_rgba(2,16,43,.05)]">
              {quote ? (
                <>
                  <p className="m-0 text-sm font-semibold text-slate-500">
                    Forfait choisi
                  </p>
                  <h2 className="mt-2 font-sora text-lg font-bold">
                    {quote.planName}
                  </h2>
                  <p className="mt-2 font-sora text-2xl font-extrabold text-brand-blue">
                    {quote.total} €{" "}
                    <span className="text-sm font-medium text-slate-500">
                      / mois
                    </span>
                  </p>
                  <dl className="mt-4 space-y-3 border-t border-slate-100 pt-4 text-sm">
                    {quote.parents && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">Parents suivis</dt>
                        <dd className="m-0 font-medium">{quote.parents}</dd>
                      </div>
                    )}
                    {quote.health && (
                      <div className="flex justify-between gap-4">
                        <dt className="text-slate-500">État de santé</dt>
                        <dd className="m-0 font-medium">{quote.health}</dd>
                      </div>
                    )}
                  </dl>
                </>
              ) : (
                <>
                  <p className="m-0 text-sm font-semibold text-slate-500">
                    Pas encore de forfait ?
                  </p>
                  <p className="mt-2 text-sm leading-[1.6] text-slate-600">
                    Trouvez la formule adaptée à votre proche avec notre
                    simulateur.
                  </p>
                </>
              )}
              <Link
                href="/tarifs"
                className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-brand-blue px-4 py-2.5 text-sm font-semibold text-brand-blue no-underline"
              >
                {quote ? "Modifier mon forfait" : "Trouver mon forfait"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-2xl bg-brand-soft2 p-6">
              <p className="m-0 inline-flex items-center gap-2 text-sm font-bold text-brand-navy">
                <Clock3 className="h-4 w-4 text-brand-blue" />
                Après l’envoi de votre demande
              </p>
              <p className="mt-2 text-sm leading-[1.6] text-slate-600">
                Les demandes sont enregistrées dans la base de préproduction
                pour être traitées par l’équipe Yittemaak.
              </p>
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
