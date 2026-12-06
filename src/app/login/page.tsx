"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const [notice, setNotice] = useState("");

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNotice(
      "Aucun code n’a été envoyé : Supabase Auth et l’envoi d’e-mails ne sont pas encore configurés. L’adresse saisie n’a pas été transmise ni enregistrée. Utilisez uniquement des données fictives.",
    );
  }

  return (
    <main className="flex min-h-screen flex-col bg-brand-soft2 px-5 py-8 sm:px-8">
      <Link
        href="/"
        className="mx-auto inline-flex w-full max-w-[1200px] items-center gap-2 text-sm text-slate-500 no-underline hover:text-brand-blue"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour à l’accueil
      </Link>

      <div className="flex flex-1 items-center justify-center py-10">
        <section className="w-full max-w-[630px] rounded-[22px] bg-white px-6 py-10 shadow-[0_12px_35px_rgba(2,16,43,.08)] sm:px-12 sm:py-12">
          <Link
            href="/"
            aria-label="Yittemaak — retour à l’accueil"
            className="mx-auto flex w-fit justify-center"
          >
            <img
              src="/assets/yittemaak-logo.png"
              alt="Yittemaak"
              className="h-[68px] w-auto object-contain"
            />
          </Link>

          <p className="mt-7 flex items-center justify-center gap-2 text-center text-sm font-bold uppercase tracking-[.18em] text-[#9A7E2E]">
            <ShieldCheck className="h-4 w-4" />
            Connexion sécurisée
          </p>
          <h1 className="mt-3 text-center font-sora text-3xl font-extrabold text-brand-navy sm:text-[38px]">
            Se connecter
          </h1>
          <p className="mx-auto mt-8 max-w-[480px] text-center text-base leading-7 text-slate-500">
            Entrez votre adresse e-mail. Si elle est reconnue, vous recevrez un
            code à saisir pour vous connecter.
          </p>

          <p
            role="note"
            className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"
          >
            Préproduction : l’envoi du code n’est pas encore activé. N’utilisez
            pas d’adresse e-mail réelle.
          </p>

          <form onSubmit={submit} className="mt-6">
            <label
              htmlFor="login-email"
              className="block text-sm font-semibold text-brand-navy"
            >
              Adresse e-mail
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="vous@exemple.com"
              required
              className="mt-2 w-full rounded-[14px] border border-slate-200 px-5 py-4 text-base outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
            />
            <button
              type="submit"
              className="mt-5 inline-flex w-full items-center justify-center gap-3 rounded-[14px] bg-brand-blue px-5 py-4 text-base font-semibold text-white hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            >
              Recevoir le code
              <ArrowRight className="h-5 w-5" />
            </button>
            {notice && (
              <p
                role="alert"
                aria-live="polite"
                className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900"
              >
                {notice}
              </p>
            )}
          </form>
        </section>
      </div>
    </main>
  );
}
