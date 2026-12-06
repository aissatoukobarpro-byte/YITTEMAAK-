"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import type { LucideIcon } from "lucide-react";
import {
  Accessibility,
  Activity,
  ArrowRight,
  BadgePercent,
  Check,
  ChevronDown,
  ChevronLeft,
  Clock,
  HeartPulse,
  Lock,
  User,
  Users,
  UsersRound,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

type Option = { id: string; label: string; icon: LucideIcon };

const PARENT_OPTIONS: Option[] = [
  { id: "1", label: "1 parent", icon: User },
  { id: "2", label: "2 parents", icon: Users },
  { id: "plus", label: "Plus de 2", icon: UsersRound },
];

const HEALTH_OPTIONS: Option[] = [
  { id: "autonome", label: "Autonome", icon: Activity },
  { id: "chronique", label: "Pathologie(s) chronique(s)", icon: HeartPulse },
  {
    id: "perte",
    label: "Perte d'autonomie ou besoins importants",
    icon: Accessibility,
  },
];

const FREQUENCY_OPTIONS = [
  { id: "trimestre", label: "Tous les trimestres" },
  { id: "mois", label: "Tous les mois" },
  { id: "continu", label: "Suivi continu" },
];

const EXTRA_OPTIONS = [
  {
    id: "referent",
    label: "Médecin référent attribué",
    desc: "Un médecin dédié à votre parent",
    price: 0,
    included: true,
  },
  {
    id: "notifications",
    label: "Notifications temps réel",
    desc: "Alertes après chaque visite",
    price: 5,
    included: false,
  },
  {
    id: "partenaires",
    label: "Accès au réseau de partenaires",
    desc: "Spécialistes et laboratoires",
    price: 8,
    included: false,
  },
] as const;

const FAQ = [
  {
    q: "Puis-je changer de formule ?",
    a: "Oui, à tout moment depuis votre espace ou en nous écrivant.",
  },
  {
    q: "Quand a lieu la première visite ?",
    a: "Sous quelques jours après votre inscription, à un horaire convenu avec votre proche.",
  },
  {
    q: "Où intervenez-vous ?",
    a: "Aujourd'hui à Dakar et ses environs. D'autres villes africaines arrivent bientôt.",
  },
];

const PARENTS_LABEL: Record<string, string> = {
  "1": "1 parent",
  "2": "2 parents",
  plus: "plus de 2 parents",
};
const HEALTH_LABEL: Record<string, string> = {
  autonome: "autonome",
  chronique: "avec une pathologie chronique",
  perte: "en perte d'autonomie",
};
const FREQUENCY_LABEL: Record<string, string> = {
  trimestre: "trimestriel",
  mois: "mensuel",
  continu: "continu",
};

function recommend(health: string | null, frequency: string | null) {
  if (
    health === "chronique" ||
    health === "perte" ||
    frequency === "mois" ||
    frequency === "continu"
  ) {
    return {
      eyebrow: "Accompagnement mensuel pour les besoins importants",
      name: "Un suivi sans distance",
      price: 60,
      features: [
        "1 visite médicale à domicile chaque mois",
        "Suivi structuré et traçable de l'évolution",
        "Intervention prioritaire à tout moment",
      ],
    };
  }
  return {
    eyebrow: "Suivi préventif régulier à domicile",
    name: "Votre parent, suivi de près",
    price: 30,
    features: [
      "1 visite médicale à domicile par trimestre",
      "Compte-rendu détaillé après chaque visite",
      "Médecin référent attribué",
    ],
  };
}

const STEPS = ["Situation", "Besoins", "Résultat"];

function QuestionBlock({
  badge,
  title,
  hint,
  onBack,
  children,
}: {
  badge: string;
  title: string;
  hint?: string;
  onBack?: () => void;
  children: ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="rounded-full bg-brand-soft px-3 py-1 text-xs font-bold uppercase tracking-[.1em] text-brand-blue">
          {badge}
        </span>
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1 text-sm text-slate-500"
          >
            <ChevronLeft className="h-4 w-4" /> Retour
          </button>
        )}
      </div>
      <h2 className="mt-4 border-l-4 border-brand-blue pl-3 font-sora text-[24px] font-extrabold">
        {title}
      </h2>
      {hint && <p className="mt-2 text-sm text-slate-500">{hint}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}

function OptionCards({
  options,
  selected,
  onSelect,
}: {
  options: Option[];
  selected: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {options.map((o) => {
        const Icon = o.icon;
        const active = selected === o.id;
        return (
          <button
            type="button"
            key={o.id}
            onClick={() => onSelect(o.id)}
            className="flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 p-6 text-center transition"
            style={{ borderColor: active ? "#0058BF" : "#e2e8f0" }}
          >
            <span
              className="flex h-12 w-12 items-center justify-center rounded-xl"
              style={{ background: active ? "#0058BF" : "#EEF4FB" }}
            >
              <Icon
                className="h-6 w-6"
                style={{ color: active ? "#fff" : "#0058BF" }}
              />
            </span>
            <span className="text-sm font-semibold">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function ProfileAside({
  parents,
  health,
  frequency,
}: {
  parents: string | null;
  health: string | null;
  frequency: string | null;
}) {
  const rows: [string, string | null][] = [
    ["Parents suivis", parents ? PARENTS_LABEL[parents] : null],
    ["État de santé", health ? HEALTH_LABEL[health] : null],
    ["Fréquence", frequency ? FREQUENCY_LABEL[frequency] : null],
  ];
  const any = parents || health || frequency;
  return (
    <aside className="h-fit rounded-2xl border border-slate-100 p-6 shadow-[0_1px_3px_rgba(2,16,43,.05)]">
      <h3 className="m-0 font-sora text-[15px] font-bold">Votre profil</h3>
      {any ? (
        <div className="mt-4 flex flex-col gap-3">
          {rows.map(([label, value]) => (
            <div key={label}>
              <div className="text-xs uppercase tracking-[.08em] text-slate-400">
                {label}
              </div>
              <div className="text-sm font-semibold text-brand-navy first-letter:uppercase">
                {value || "—"}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-3 text-[13px] leading-[1.6] text-slate-400">
          Vos réponses s'afficheront ici au fil du questionnaire. La
          recommandation et le tarif s'afficheront à la dernière étape.
        </p>
      )}
    </aside>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-xl border border-slate-100">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left"
      >
        <span className="text-sm font-semibold text-brand-navy">{q}</span>
        <ChevronDown
          className="h-4 w-4 flex-none text-slate-400 transition-transform"
          style={{ transform: open ? "rotate(180deg)" : "none" }}
        />
      </button>
      {open && (
        <p className="px-5 pb-4 text-sm leading-[1.6] text-slate-600">{a}</p>
      )}
    </div>
  );
}

export default function TarifsPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [parents, setParents] = useState<string | null>(null);
  const [health, setHealth] = useState<string | null>(null);
  const [frequency, setFrequency] = useState<string | null>(null);
  const [extras, setExtras] = useState<Record<string, boolean>>({
    notifications: false,
    partenaires: false,
  });

  const duo = parents === "2" || parents === "plus";
  const plan = recommend(health, frequency);
  const total =
    (duo ? Math.round(plan.price * 0.9) : plan.price) +
    (extras.notifications ? 5 : 0) +
    (extras.partenaires ? 8 : 0);
  const frequencyText = (frequency && FREQUENCY_LABEL[frequency]) || "régulier";

  function reset() {
    setStep(1);
    setParents(null);
    setHealth(null);
    setFrequency(null);
    setExtras({ notifications: false, partenaires: false });
  }

  function subscribe() {
    const forfait = {
      plan_name: plan.name,
      parents: parents ? PARENTS_LABEL[parents] : null,
      health: health ? HEALTH_LABEL[health] : null,
      frequency: frequency ? FREQUENCY_LABEL[frequency] : null,
      options: [
        extras.notifications && "Notifications temps réel",
        extras.partenaires && "Accès au réseau de partenaires",
      ].filter(Boolean),
      total,
    };
    try {
      sessionStorage.setItem("yt-forfait", JSON.stringify(forfait));
    } catch {
      // ignore
    }
    router.push("/inscription");
  }

  return (
    <div>
      <SiteHeader />

      <section className="mx-auto max-w-[1000px] px-6 py-12">
        <div className="text-center">
          <h1 className="m-0 font-sora text-[length:clamp(1.45rem,4.5vw,2.125rem)] font-extrabold">
            Trouvez le forfait Yittemaak qui vous correspond
          </h1>
          <p className="mt-3 text-[17px] text-slate-600">
            Répondez à quelques questions pour obtenir une recommandation
            personnalisée.
          </p>
          <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-1.5 text-sm text-slate-500">
            <Clock className="h-4 w-4" /> 1 minute
          </span>
        </div>

        {/* Stepper */}
        <div className="mx-auto mt-10 flex max-w-[560px] items-center">
          {STEPS.map((label, idx) => {
            const n = idx + 1;
            const done = step >= n;
            return (
              <div key={label} className="flex flex-1 items-center last:flex-none">
                <div className="flex flex-col items-center">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold"
                    style={{
                      background: done ? "#0058BF" : "#fff",
                      color: done ? "#fff" : "#94A3B8",
                      border: done ? "none" : "1px solid #e2e8f0",
                    }}
                  >
                    {n}
                  </span>
                  <span className="mt-1.5 text-xs font-medium text-slate-500">
                    {label}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <span
                    className="mx-2 h-px flex-1"
                    style={{ background: step > n ? "#0058BF" : "#e2e8f0" }}
                  />
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-10">
          {step < 3 ? (
            <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
              <div className="rounded-2xl border border-slate-100 p-7 shadow-[0_1px_3px_rgba(2,16,43,.05)]">
                {step === 1 && (
                  <QuestionBlock
                    badge="Question 1 sur 3"
                    title="Combien de parents souhaitez-vous suivre ?"
                    hint="Cliquez sur une carte pour passer directement à la suite."
                  >
                    <OptionCards
                      options={PARENT_OPTIONS}
                      selected={parents}
                      onSelect={(id) => {
                        setParents(id);
                        setStep(2);
                      }}
                    />
                  </QuestionBlock>
                )}
                {step === 2 && (
                  <QuestionBlock
                    badge="Question 2 sur 3"
                    title="Quel est l'état de santé général ?"
                    onBack={() => setStep(1)}
                  >
                    <OptionCards
                      options={HEALTH_OPTIONS}
                      selected={health}
                      onSelect={setHealth}
                    />
                    <div className="mt-6 rounded-xl border border-slate-100 bg-[#FAFBFC] p-5">
                      <p className="m-0 text-sm font-semibold">
                        Fréquence de suivi souhaitée{" "}
                        <span className="font-normal text-slate-400">
                          (facultatif)
                        </span>
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {FREQUENCY_OPTIONS.map((f) => {
                          const active = frequency === f.id;
                          return (
                            <button
                              type="button"
                              key={f.id}
                              onClick={() => setFrequency(active ? null : f.id)}
                              className="cursor-pointer rounded-full border px-4 py-2 text-sm font-medium"
                              style={{
                                background: active ? "#0058BF" : "#fff",
                                color: active ? "#fff" : "#475569",
                                borderColor: active ? "#0058BF" : "#e2e8f0",
                              }}
                            >
                              {f.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      disabled={!health}
                      className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-blue px-6 py-[14px] text-sm font-semibold text-white disabled:opacity-50"
                    >
                      Voir ma recommandation <ArrowRight className="h-4 w-4" />
                    </button>
                  </QuestionBlock>
                )}
              </div>
              <ProfileAside
                parents={parents}
                health={health}
                frequency={frequency}
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-100 p-7 shadow-[0_1px_3px_rgba(2,16,43,.05)]">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex items-center gap-1 text-sm text-slate-500"
              >
                <ChevronLeft className="h-4 w-4" /> Retour
              </button>
              <p className="mt-3 inline-block rounded-full bg-brand-soft px-3 py-1 text-xs font-bold uppercase tracking-[.12em] text-brand-blue">
                Votre recommandation
              </p>
              <h2 className="mt-3 font-sora text-[26px] font-extrabold">
                Voici le forfait le plus adapté
              </h2>
              <p className="mt-2 text-[15px] text-slate-600">
                Parce que vous suivez {parents ? PARENTS_LABEL[parents] : ""}{" "}
                {health ? HEALTH_LABEL[health] : ""} avec un suivi{" "}
                {frequencyText} souhaité, nous recommandons :
              </p>
              {duo && (
                <div className="mt-5 flex items-center gap-2 rounded-xl border border-[#CFE0F5] bg-brand-soft px-4 py-3 text-sm text-brand-blue">
                  <BadgePercent className="h-5 w-5 flex-none" />
                  <span>
                    <span className="font-bold">Option Duo (-10%)</span>{" "}
                    appliquée automatiquement car vous suivez 2 parents ou
                    plus.
                  </span>
                </div>
              )}
              <div className="relative mt-4 rounded-2xl border-2 border-brand-blue p-6">
                <span className="absolute -top-3 right-5 rounded-full bg-brand-blue px-3 py-1 text-xs font-bold uppercase tracking-[.1em] text-white">
                  Recommandé
                </span>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="m-0 text-sm text-slate-500">{plan.eyebrow}</p>
                    <h3 className="mt-1 font-sora text-[22px] font-extrabold">
                      {plan.name}
                    </h3>
                  </div>
                  <div className="font-sora text-[26px] font-extrabold text-brand-blue">
                    {plan.price} €
                    <span className="text-sm font-medium text-slate-400">
                      {" "}
                      / mois
                    </span>
                  </div>
                </div>
                <div className="mt-4 flex flex-col gap-2.5">
                  {plan.features.map((f) => (
                    <div
                      key={f}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <Check className="mt-0.5 h-4 w-4 flex-none text-[#1B7F5C]" />{" "}
                      {f}
                    </div>
                  ))}
                </div>
              </div>

              <h3 className="mt-7 font-sora text-sm font-bold uppercase tracking-[.08em] text-slate-500">
                Options
              </h3>
              <div className="mt-3 flex flex-col gap-2">
                {EXTRA_OPTIONS.map((o) => {
                  const active = o.included || extras[o.id];
                  return (
                    <div
                      key={o.id}
                      className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 px-5 py-4"
                    >
                      <div>
                        <div className="text-sm font-semibold">{o.label}</div>
                        <div className="text-xs text-slate-400">{o.desc}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-slate-500">
                          {o.included ? "Inclus" : `+${o.price} €/mois`}
                        </span>
                        {!o.included && (
                          <button
                            type="button"
                            onClick={() =>
                              setExtras((prev) => ({
                                ...prev,
                                [o.id]: !prev[o.id],
                              }))
                            }
                            className="relative h-6 w-11 rounded-full transition"
                            style={{ background: active ? "#0058BF" : "#cbd5e1" }}
                            aria-label={o.label}
                          >
                            <span
                              className="absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all"
                              style={{ left: active ? "22px" : "2px" }}
                            />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-5 rounded-2xl bg-brand-soft p-5 text-center">
                <p className="m-0 text-xs font-bold uppercase tracking-[.14em] text-slate-500">
                  Total estimé
                </p>
                <div className="mt-1 font-sora text-[length:clamp(1.375rem,4vw,1.875rem)] font-extrabold text-brand-blue">
                  {total} €{" "}
                  <span className="text-sm font-medium text-slate-400">
                    / mois
                  </span>
                </div>
                {duo && (
                  <p className="m-0 text-xs text-slate-400">
                    Inclut la remise Duo de -10%
                  </p>
                )}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={reset}
                  className="text-sm font-medium text-slate-500 underline"
                >
                  Revoir mes réponses
                </button>
                <button
                  type="button"
                  onClick={subscribe}
                  className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-6 py-[14px] text-sm font-semibold text-white"
                >
                  Souscrire à ce forfait <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mt-10 rounded-2xl border border-slate-100 p-6 text-center shadow-[0_1px_3px_rgba(2,16,43,.05)]">
          <p className="m-0 inline-flex items-center gap-2 text-sm font-bold text-brand-navy">
            <Lock className="h-4 w-4 text-brand-blue" /> Paiement 100% sécurisé
          </p>
          <p className="mt-2 text-sm text-slate-500">
            Paiements sécurisés par carte bancaire, Sendwave et Orange Money.
            Chiffrement SSL · RGPD.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
            {["VISA", "Mastercard", "Sendwave", "Orange Money"].map((p) => (
              <span
                key={p}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600"
              >
                {p}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-12">
          <h2 className="font-sora text-[24px] font-extrabold">
            Questions fréquentes
          </h2>
          <div className="mt-5 flex flex-col gap-3">
            {FAQ.map((f) => (
              <FaqItem key={f.q} q={f.q} a={f.a} />
            ))}
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
