"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Clock3, UserPlus } from "lucide-react";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { useForfait } from "@/components/forfait-provider";

const inputClass =
  "mt-1.5 w-full rounded-[10px] border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue";

export default function InscriptionPage() {
  const { quote } = useForfait();
  const [notice, setNotice] = useState("");

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNotice(
      "Aucune demande n’a été envoyée : Supabase n’est pas encore connecté. Les informations saisies ne sont pas enregistrées. Utilisez uniquement des données fictives et ne saisissez aucune information médicale réelle.",
    );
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
              className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-[1.5] text-amber-900"
            >
              Formulaire en préproduction : aucun renseignement ne sera envoyé
              ni enregistré. N’utilisez que des données fictives et ne saisissez
              pas de détails médicaux.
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
              placeholder="Ville de votre proche et type d’accompagnement souhaité…"
              className={`${inputClass} resize-y`}
            />

            <button
              type="submit"
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-blue px-5 py-3 text-sm font-semibold text-white"
            >
              Envoyer ma demande
              <ArrowRight className="h-4 w-4" />
            </button>
            {notice && (
              <p
                role="status"
                aria-live="polite"
                className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-[1.5] text-amber-900"
              >
                {notice}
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
                Formulaire en préparation
              </p>
              <p className="mt-2 text-sm leading-[1.6] text-slate-600">
                Les demandes pourront être traitées après la connexion du
                backend et la validation du parcours de consentement.
              </p>
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
