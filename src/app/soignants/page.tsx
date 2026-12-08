"use client";

import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser";
import {
  Check,
  HeartHandshake,
  Mail,
  Phone,
  Stethoscope,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent, ReactNode } from "react";

const PHONE_LABEL = "+221 33 800 00 00";
const PHONE_TEL = "+221338000000";
const EMAIL = "aissatou.kobar@yittemaak.com";
const PROFESSIONS = ["Médecin", "Infirmier(ère)", "Sage-femme", "Autre"];

const reasons = [
  {
    icon: Users,
    title: "Des patients fidélisés",
    text: "Un suivi régulier auprès de familles engagées, qui apprécient votre travail dans la durée.",
  },
  {
    icon: Wallet,
    title: "Rémunération transparente",
    text: "Tarifs clairs par visite, paiement en temps et en heure, conditions discutées dès le départ.",
  },
  {
    icon: HeartHandshake,
    title: "Un impact humain",
    text: "Vous offrez de la sérénité aux familles, et un vrai accompagnement aux aînés du pays.",
  },
];

const requirements = [
  "Diplôme reconnu et expérience clinique solide",
  "Basé à Dakar ou environs (autres villes bientôt)",
  "Disponibilité pour des visites à domicile programmées",
  "Sens de l'écoute, ponctualité, rapports rigoureux",
  "Engagement à respecter notre charte qualité",
];

function Ctas({ onApply }: { onApply: () => void }) {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <a
        href={`tel:${PHONE_TEL}`}
        className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-[22px] py-[13px] text-sm font-semibold text-white no-underline"
      >
        <Phone className="h-4 w-4" /> Nous appeler
      </a>
      <button
        type="button"
        onClick={onApply}
        className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-brand-blue bg-white px-[22px] py-[13px] text-sm font-semibold text-brand-blue"
      >
        <Mail className="h-4 w-4" /> Postuler
      </button>
    </div>
  );
}

function Modal({
  title,
  onClose,
  children,
  maxWidth = 460,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: number;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[1000] overflow-y-auto overscroll-contain bg-black/40">
      <div className="flex min-h-full items-center justify-center px-4 pb-24 pt-6 sm:py-8">
        <dialog
          open
          aria-modal="true"
          aria-labelledby="application-dialog-title"
          className="relative m-0 w-full min-w-0 rounded-2xl border-0 bg-white p-6 text-slate-900 shadow-[0_24px_60px_-12px_rgba(2,16,43,.4)]"
          style={{ maxWidth }}
        >
          <div className="flex items-start justify-between gap-4">
            <h3
              id="application-dialog-title"
              className="m-0 font-sora text-lg font-bold"
            >
              {title}
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer border-none bg-transparent text-slate-400"
              aria-label="Fermer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="mt-4">{children}</div>
        </dialog>
      </div>
    </div>
  );
}

type FormState = {
  full_name: string;
  profession: string;
  email: string;
  phone: string;
  message: string;
};

function ApplyModal({ onClose }: { onClose: () => void }) {
  const [form, setForm] = useState<FormState>({
    full_name: "",
    profession: "Médecin",
    email: "",
    phone: "",
    message: "",
  });
  const [notice, setNotice] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const update =
    (key: keyof FormState) =>
    (
      e: ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) =>
      setForm({ ...form, [key]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    setNotice(null);

    try {
      const { error } = await getSupabaseBrowserClient()
        .from("caregiver_applications")
        .insert({
          full_name: form.full_name.trim(),
          profession: form.profession,
          email: form.email.trim().toLowerCase(),
          phone: form.phone.trim(),
          message: form.message.trim(),
        });

      if (error) {
        console.error("Caregiver application failed:", error.code);
        setNotice({
          kind: "error",
          text: "Votre candidature n’a pas pu être envoyée. Réessayez dans quelques instants.",
        });
        return;
      }

      setForm({
        full_name: "",
        profession: "Médecin",
        email: "",
        phone: "",
        message: "",
      });
      setNotice({
        kind: "success",
        text: "Votre candidature a bien été enregistrée. L’équipe Yittemaak vous recontactera.",
      });
    } catch {
      console.error("Caregiver application could not reach Supabase.");
      setNotice({
        kind: "error",
        text: "Le service est momentanément indisponible. Réessayez dans quelques instants.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputCls =
    "mt-1.5 w-full rounded-[10px] border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-brand-blue";

  return (
    <Modal title="Postuler comme soignant" onClose={onClose} maxWidth={500}>
      <form onSubmit={submit}>
        <p
          role="note"
          className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-sm leading-[1.5] text-slate-700"
        >
          Vos coordonnées et votre message seront transmis à Yittemaak pour
          traiter votre candidature. N’indiquez aucun détail médical.
        </p>
        <p className="text-sm leading-[1.5] text-slate-500">
          Laissez-nous vos coordonnées, nous vous recontactons.
        </p>
        <label htmlFor="ap-name" className="mt-4 block text-sm font-semibold">
          Nom complet
        </label>
        <input
          id="ap-name"
          required
          maxLength={120}
          value={form.full_name}
          onChange={update("full_name")}
          className={inputCls}
        />
        <label
          htmlFor="ap-profession"
          className="mt-4 block text-sm font-semibold"
        >
          Profession
        </label>
        <select
          id="ap-profession"
          value={form.profession}
          onChange={update("profession")}
          className={`${inputCls} bg-white`}
        >
          {PROFESSIONS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ap-email" className="block text-sm font-semibold">
              Email
            </label>
            <input
              id="ap-email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              value={form.email}
              onChange={update("email")}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="ap-phone" className="block text-sm font-semibold">
              Téléphone
            </label>
            <input
              id="ap-phone"
              type="tel"
              required
              maxLength={40}
              value={form.phone}
              onChange={update("phone")}
              placeholder="+221 …"
              className={inputCls}
            />
          </div>
        </div>
        <label
          htmlFor="ap-message"
          className="mt-4 block text-sm font-semibold"
        >
          Message
        </label>
        <textarea
          id="ap-message"
          rows={3}
          required
          maxLength={1500}
          value={form.message}
          onChange={update("message")}
          placeholder="Spécialité, expérience, disponibilités…"
          className={`${inputCls} resize-y`}
        />
        {notice && (
          <p
            role={notice.kind === "error" ? "alert" : "status"}
            aria-live="polite"
            className={`mt-3 rounded-lg border p-3 text-sm ${
              notice.kind === "error"
                ? "border-red-200 bg-red-50 text-red-900"
                : "border-green-200 bg-green-50 text-green-900"
            }`}
          >
            {notice.text}
          </p>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-[10px] border border-slate-200 bg-white px-4 py-[9px] text-sm font-semibold text-slate-700"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer rounded-[10px] bg-brand-blue px-4 py-[9px] text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Envoi en cours…" : "Envoyer ma candidature"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default function SoignantsPage() {
  const [open, setOpen] = useState(false);
  const openModal = () => setOpen(true);

  return (
    <div>
      <SiteHeader />

      <section className="mx-auto max-w-[820px] px-6 py-16 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-1.5 text-sm font-medium text-brand-blue">
          <Stethoscope className="h-4 w-4" /> Vous êtes soignant ?
        </span>
        <h1 className="mt-6 font-sora text-[length:clamp(1.75rem,6vw,2.75rem)] font-extrabold leading-[1.1]">
          Rejoignez un réseau de{" "}
          <span className="text-brand-blue">soignants engagés.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-[560px] text-[17px] leading-[1.6] text-slate-600">
          Médecins, infirmiers, sages-femmes basés au Sénégal : participez à un
          suivi médical humain et exigeant pour les familles de la diaspora.
        </p>
        <div className="mt-8">
          <Ctas onApply={openModal} />
        </div>
      </section>

      <section className="bg-brand-soft2">
        <div className="mx-auto max-w-[1100px] px-6 py-20">
          <div className="text-center">
            <p className="m-0 text-xs font-bold uppercase tracking-[.18em] text-brand-blue">
              Pourquoi nous rejoindre
            </p>
            <h2 className="mt-3 font-sora text-[length:clamp(1.375rem,4vw,1.875rem)] font-extrabold leading-[1.2]">
              Un cadre de travail clair, respectueux et valorisant.
            </h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {reasons.map((r) => {
              const Icon = r.icon;
              return (
                <div
                  key={r.title}
                  className="rounded-2xl border border-slate-100 bg-white p-7 shadow-[0_1px_3px_rgba(2,16,43,.05)]"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft">
                    <Icon className="h-6 w-6 text-brand-blue" />
                  </span>
                  <h3 className="mt-4 font-sora text-[17px] font-bold">
                    {r.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-[1.6] text-slate-600">
                    {r.text}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[760px] px-6 py-20">
        <h2 className="text-center font-sora text-[28px] font-extrabold">
          Ce que nous recherchons
        </h2>
        <div className="mt-8 flex flex-col gap-3">
          {requirements.map((r) => (
            <div
              key={r}
              className="flex items-center gap-3 rounded-xl border border-slate-100 px-5 py-4"
            >
              <Check className="h-5 w-5 flex-none text-[#1B7F5C]" />
              <span className="text-sm text-slate-700">{r}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-brand-soft2">
        <div className="mx-auto max-w-[760px] px-6 py-20 text-center">
          <h2 className="m-0 font-sora text-[length:clamp(1.375rem,4vw,1.875rem)] font-extrabold">
            Prêt à rejoindre Yittemaak ?
          </h2>
          <p className="mx-auto mt-4 max-w-[520px] text-[15px] leading-[1.6] text-slate-600">
            Envoyez-nous votre candidature ou appelez-nous directement. Nous
            revenons vers vous sous 48h ouvrées.
          </p>
          <div className="mt-7">
            <Ctas onApply={openModal} />
          </div>
          <p className="mt-6 text-sm text-slate-400">
            <a href={`mailto:${EMAIL}`} className="text-slate-500 no-underline">
              {EMAIL}
            </a>{" "}
            ·{" "}
            <a
              href={`tel:${PHONE_TEL}`}
              className="text-slate-500 no-underline"
            >
              {PHONE_LABEL}
            </a>
          </p>
        </div>
      </section>

      <SiteFooter />

      {open && <ApplyModal onClose={() => setOpen(false)} />}
    </div>
  );
}
