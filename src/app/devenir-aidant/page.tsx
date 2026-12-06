import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  ClipboardCheck,
  FileText,
  HeartHandshake,
  ListChecks,
  Stethoscope,
  UserPlus,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const reasons = [
  {
    icon: Stethoscope,
    title: "Un médecin de confiance",
    text: "Un soignant qualifié se rend au domicile de votre proche pour un suivi humain et régulier.",
  },
  {
    icon: FileText,
    title: "Un rapport après chaque visite",
    text: "Vous recevez un compte-rendu clair, même à des milliers de kilomètres.",
  },
  {
    icon: HeartHandshake,
    title: "La sérénité, à distance",
    text: "Plus besoin de tout gérer seul depuis l’étranger : on veille sur les vôtres avec vous.",
  },
];

const steps = [
  {
    icon: ListChecks,
    title: "Trouvez votre forfait",
    text: "Répondez à 3 questions pour obtenir la formule adaptée à la situation de votre proche.",
  },
  {
    icon: UserPlus,
    title: "Envoyez votre demande",
    text: "Laissez vos coordonnées et le forfait choisi. Cela prend moins de 2 minutes.",
  },
  {
    icon: ClipboardCheck,
    title: "Validation sous 24h",
    text: "Notre équipe valide votre demande, crée votre accès et organise la première visite.",
  },
];

function Ctas() {
  return (
    <div className="flex flex-wrap justify-center gap-3">
      <Link
        href="/tarifs"
        className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-[22px] py-[13px] text-sm font-semibold text-white no-underline"
      >
        Trouver mon forfait <ArrowRight className="h-4 w-4" />
      </Link>
      <Link
        href="/inscription"
        className="inline-flex items-center gap-2 rounded-full border-2 border-brand-blue bg-white px-[22px] py-[13px] text-sm font-semibold text-brand-blue no-underline"
      >
        Faire ma demande directement
      </Link>
    </div>
  );
}

export default function DevenirAidantPage() {
  return (
    <div>
      <SiteHeader />

      <section className="mx-auto max-w-[820px] px-6 py-16 text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-1.5 text-sm font-medium text-brand-blue">
          <HeartHandshake className="h-4 w-4" /> Vous êtes aidant ?
        </span>
        <h1 className="mt-6 font-sora text-[length:clamp(1.75rem,6vw,2.75rem)] font-extrabold leading-[1.1]">
          Veillez sur vos parents{" "}
          <span className="text-brand-blue">restés au pays.</span>
        </h1>
        <p className="mx-auto mt-5 max-w-[560px] text-[17px] leading-[1.6] text-slate-600">
          Familles de la diaspora : offrez à vos aînés un suivi médical à
          domicile, et gardez l’esprit tranquille où que vous soyez.
        </p>
        <div className="mt-8">
          <Ctas />
        </div>
      </section>

      <section className="bg-brand-soft2">
        <div className="mx-auto max-w-[1100px] px-6 py-20">
          <div className="text-center">
            <p className="m-0 text-xs font-bold uppercase tracking-[.18em] text-brand-blue">
              Pourquoi Yittemaak
            </p>
            <h2 className="mt-3 font-sora text-[length:clamp(1.375rem,4vw,1.875rem)] font-extrabold leading-[1.2]">
              Un accompagnement pensé pour la diaspora.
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

      <section className="mx-auto max-w-[1000px] px-6 py-20">
        <h2 className="text-center font-sora text-[28px] font-extrabold">
          Comment ça marche
        </h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map((s, i) => {
            const Icon = s.icon;
            return (
              <div
                key={s.title}
                className="relative rounded-2xl border border-slate-100 p-7"
              >
                <span className="absolute right-5 top-5 font-sora text-[28px] font-extrabold text-slate-100">
                  0{i + 1}
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft">
                  <Icon className="h-6 w-6 text-brand-blue" />
                </span>
                <h3 className="mt-4 font-sora text-[17px] font-bold">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-sm leading-[1.6] text-slate-600">
                  {s.text}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-brand-soft2">
        <div className="mx-auto max-w-[760px] px-6 py-20 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft">
            <CalendarClock className="h-6 w-6 text-brand-blue" />
          </span>
          <h2 className="mt-5 font-sora text-[length:clamp(1.375rem,4vw,1.875rem)] font-extrabold">
            Prêt à prendre soin des vôtres ?
          </h2>
          <p className="mx-auto mt-4 max-w-[520px] text-[15px] leading-[1.6] text-slate-600">
            Choisissez votre forfait et envoyez votre demande. Nous revenons
            vers vous sous 24h.
          </p>
          <div className="mt-7">
            <Ctas />
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
