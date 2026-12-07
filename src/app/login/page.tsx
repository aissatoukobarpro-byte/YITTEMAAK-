"use client";

import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { FormEvent } from "react";

type Notice = {
  kind: "success" | "error";
  text: string;
};

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code" | "authenticated">("email");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function sendCode(address: string) {
    setIsSubmitting(true);
    setNotice(null);

    try {
      const { error } = await getSupabaseBrowserClient().auth.signInWithOtp({
        email: address,
        options: { shouldCreateUser: false },
      });

      if (error) {
        console.error("Supabase OTP request failed:", error.code);
        setNotice({
          kind: "error",
          text: "Le code n’a pas pu être envoyé. Vérifiez l’adresse, l’existence du compte et la configuration e-mail, puis réessayez.",
        });
        return;
      }

      setEmail(address);
      setStep("code");
      setNotice({
        kind: "success",
        text: "Si cette adresse correspond à un compte existant, un code lui a été envoyé.",
      });
    } catch {
      console.error("Supabase OTP request could not be completed.");
      setNotice({
        kind: "error",
        text: "Le service de connexion est momentanément indisponible. Réessayez plus tard.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  function submitEmail(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const address = String(formData.get("email") ?? "")
      .trim()
      .toLowerCase();
    void sendCode(address);
  }

  async function submitCode(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsSubmitting(true);
    setNotice(null);

    try {
      const { data, error } = await getSupabaseBrowserClient().auth.verifyOtp({
        email,
        token: code.trim(),
        type: "email",
      });

      if (error || !data.session) {
        if (error) {
          console.error("Supabase OTP verification failed:", error.code);
        }
        setNotice({
          kind: "error",
          text: "Ce code est invalide ou expiré. Vérifiez-le ou demandez-en un nouveau.",
        });
        return;
      }

      router.replace("/espace");
    } catch {
      console.error("Supabase OTP verification could not be completed.");
      setNotice({
        kind: "error",
        text: "La vérification du code a échoué. Réessayez plus tard.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function signOut() {
    setIsSubmitting(true);
    try {
      const { error } = await getSupabaseBrowserClient().auth.signOut();
      if (error) {
        console.error("Supabase sign-out failed:", error.code);
        setNotice({
          kind: "error",
          text: "La déconnexion n’a pas abouti. Réessayez.",
        });
        return;
      }
      setStep("email");
      setCode("");
      setNotice({ kind: "success", text: "Vous êtes déconnecté." });
    } catch {
      console.error("Supabase sign-out could not be completed.");
      setNotice({
        kind: "error",
        text: "La déconnexion n’a pas abouti. Réessayez.",
      });
    } finally {
      setIsSubmitting(false);
    }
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
            className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-6 text-slate-700"
          >
            Seuls les comptes déjà créés peuvent se connecter. Aucun compte
            n’est créé à partir de cette page.
          </p>

          {step === "email" && (
            <form onSubmit={submitEmail} className="mt-6">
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
                maxLength={254}
                required
                className="mt-2 w-full rounded-[14px] border border-slate-200 px-5 py-4 text-base outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-5 inline-flex w-full items-center justify-center gap-3 rounded-[14px] bg-brand-blue px-5 py-4 text-base font-semibold text-white hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Envoi en cours…" : "Recevoir le code"}
                <ArrowRight className="h-5 w-5" />
              </button>
            </form>
          )}

          {step === "code" && (
            <form onSubmit={submitCode} className="mt-6">
              <p className="text-sm leading-6 text-slate-600">
                Saisissez le code envoyé à <strong>{email}</strong>.
              </p>
              <label
                htmlFor="login-code"
                className="mt-5 block text-sm font-semibold text-brand-navy"
              >
                Code à usage unique
              </label>
              <input
                id="login-code"
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                maxLength={10}
                required
                className="mt-2 w-full rounded-[14px] border border-slate-200 px-5 py-4 text-center text-xl tracking-[.3em] outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15"
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-5 inline-flex w-full items-center justify-center gap-3 rounded-[14px] bg-brand-blue px-5 py-4 text-base font-semibold text-white hover:brightness-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Vérification…" : "Valider le code"}
                <ArrowRight className="h-5 w-5" />
              </button>
              <div className="mt-4 flex justify-between gap-4 text-sm">
                <button
                  type="button"
                  onClick={() => {
                    setStep("email");
                    setCode("");
                    setNotice(null);
                  }}
                  className="text-brand-blue underline"
                >
                  Modifier l’adresse
                </button>
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => void sendCode(email)}
                  className="text-brand-blue underline disabled:opacity-60"
                >
                  Renvoyer le code
                </button>
              </div>
            </form>
          )}

          {step === "authenticated" && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => void signOut()}
              className="mt-6 inline-flex w-full items-center justify-center rounded-[14px] border border-slate-200 px-5 py-4 text-base font-semibold text-brand-navy disabled:opacity-60"
            >
              {isSubmitting ? "Déconnexion…" : "Se déconnecter"}
            </button>
          )}

          {notice && (
            <p
              role={notice.kind === "error" ? "alert" : "status"}
              aria-live="polite"
              className={`mt-4 rounded-xl border p-4 text-sm leading-6 ${
                notice.kind === "error"
                  ? "border-red-200 bg-red-50 text-red-900"
                  : "border-green-200 bg-green-50 text-green-900"
              }`}
            >
              {notice.text}
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
