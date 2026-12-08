"use client";

import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  FileText,
  Heart,
  MapPin,
  Quote,
  ShieldCheck,
  Stethoscope,
  Users,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

const testimonials = [
  {
    name: "Mère Awa",
    place: "Sénégal",
    photo: "/assets/mere-awa.jpg",
    quote:
      "« Je suis très contente de cette initiative. Le Dr Diallo est à l’écoute et bienveillant. Je n’ai plus besoin de me déplacer à l’hôpital ni de faire la queue toute la journée. J’apprécie énormément ce confort que ma fille m’a offert. »",
  },
  {
    name: "Cathy W.",
    place: "Washington DC (USA)",
    photo: "/assets/cathy.jpg",
    quote:
      "« YitteMaak gave me the insight I needed into my mother’s health. I now have a single point of access for everything related to her in-home medical visits, her at-home blood tests, and a doctor’s report after each visit. It’s simple, effective, and reasonably priced. Immigrants needed this service. »",
  },
  {
    name: "Marième K.",
    place: "Belgique",
    photo: "/assets/marieme-k.jpg",
    quote:
      "« Un grand merci au Dr Diallo pour sa patience et son écoute. Ma mère se sent enfin comprise et accompagnée. Je suis rassurée de savoir qu’elle est entre de bonnes mains. »",
  },
  {
    name: "Abdourahmane",
    place: "France",
    photo: "/assets/abdourahmane.jpg",
    quote:
      "« Mes parents bénéficient du forfait DUO, et cela me rassure énormément. Un médecin passe tous les trois mois pour faire un point complet avec eux. »",
  },
];

const partners = [
  {
    name: "HEC Stand Up",
    label: "HEC STAND UP",
    logo: "/assets/partners/hec-standup.png",
  },
  {
    name: "Station F",
    label: "STATION F",
    logo: "/assets/partners/station-f.png",
  },
  {
    name: "Ticket for Change",
    label: "TICKET FOR CHANGE",
    logo: "/assets/partners/ticket-for-change.png",
  },
];

const pains = [
  "Sentiment de ne pas être écoutés",
  "Suivi médical irrégulier ou flou",
  "Traitements mal expliqués, anxiété face à la maladie",
  "Difficulté à se déplacer jusqu'à l'hôpital",
];

const answers = [
  "Un médecin qualifié et spécialisé attribué à votre aîné",
  "Des visites à domicile : plus besoin d'aller à l'hôpital",
  "Ajustement et explication des traitements, rassurance",
  "Alerte et éducation de la famille pour bien vieillir",
];

const features = [
  {
    icon: <Stethoscope className="h-5 w-5 text-brand-blue" />,
    title: "Visite médicale à domicile",
    text: "Un médecin qualifié se rend chez votre proche pour un bilan complet.",
  },
  {
    icon: <FileText className="h-5 w-5 text-brand-blue" />,
    title: "Rapport & recommandations",
    text: "Compte-rendu détaillé partagé à la famille après chaque visite.",
  },
  {
    icon: <Heart className="h-5 w-5 text-brand-blue" />,
    title: "Suivi continu",
    text: "Ajustement des traitements, alertes, coordination avec les spécialistes.",
  },
];

const wellbeing = [
  {
    emoji: "🏃‍♂️",
    tag: "Mouvement",
    title: "Coach sportif adapté",
    text: "Des séances douces à domicile pour garder force, équilibre et autonomie — au rythme de chacun.",
  },
  {
    emoji: "🚗",
    tag: "Lien social",
    title: "Chauffeur privé de confiance",
    text: "Un accompagnement aux rendez-vous, aux courses ou en famille. Sortir, voir du monde, renouer les liens.",
  },
  {
    emoji: "💅",
    tag: "Soin de soi",
    title: "Manucure & pédicure",
    text: "Le soin des mains et des pieds, essentiel après un certain âge — un moment de douceur et de dignité.",
  },
  {
    emoji: "💇‍♀️",
    tag: "Bien-être",
    title: "Coiffure à domicile",
    text: "Se sentir soigné et fier de soi, sans avoir à se déplacer. La confiance se lit aussi dans le miroir.",
  },
];

function CheckCircle() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#0058BF"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mt-0.5 flex-none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

export default function Home() {
  return (
    <div>
      <SiteHeader />

      {/* HERO */}
      <section className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-6 py-12 sm:py-16 lg:grid-cols-2 lg:gap-12">
        <div>
          <h1 className="m-0 font-sora text-[length:clamp(2rem,7vw,3.5rem)] font-extrabold leading-[1.04] tracking-[-0.02em]">
            Offrez à vos parents restés au pays{" "}
            <span className="text-brand-blue">les soins qu'ils méritent.</span>
          </h1>
          <p className="mt-6 max-w-[520px] text-lg leading-[1.6] text-slate-600">
            Assurez les soins de vos parents grâce à des visites médicales à
            domicile réalisées par des médecins qualifiés.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/tarifs"
              className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-[26px] py-[15px] text-sm font-semibold text-white no-underline shadow-[0_1px_3px_rgba(0,0,0,.1)]"
            >
              Trouver mon forfait <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/inscription"
              className="inline-flex items-center gap-2 rounded-full border-2 border-brand-blue bg-white px-[26px] py-[15px] text-sm font-semibold text-brand-blue no-underline"
            >
              Faire ma demande directement
            </Link>
          </div>
          <div className="mt-10 flex items-center gap-4">
            <span className="text-xs font-semibold uppercase tracking-[.08em] text-slate-500">
              Disponible à
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium">
              🇸🇳 Dakar, Sénégal
            </span>
          </div>
        </div>

        <div>
          <div className="h-[300px] overflow-hidden rounded-3xl shadow-[0_20px_40px_-12px_rgba(2,16,43,.25)] sm:h-[400px] lg:h-[480px]">
            <img
              src="/assets/hero-doctor.jpg"
              alt="Médecin avec une patiente âgée à domicile au Sénégal"
              className="block h-full w-full object-cover"
            />
          </div>
          <div className="mt-6 flex justify-center">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-[0_12px_24px_-8px_rgba(2,16,43,.18)]">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft">
                <FileText className="h-5 w-5 text-brand-blue" />
              </div>
              <div>
                <div className="text-sm font-bold">Rapport envoyé</div>
                <div className="text-xs text-slate-500">
                  Visite du 14 mars · Dakar
                </div>
              </div>
            </div>
          </div>
          <div className="mt-12 flex items-center justify-center gap-6 text-lg font-bold">
            <span>🇫🇷 France</span>
            <span className="flex items-center gap-2 text-brand-blue">
              <span className="h-px w-10 bg-brand-blue" />
              <Heart className="h-5 w-5 fill-brand-blue" />
              <span className="h-px w-10 bg-brand-blue" />
            </span>
            <span>Sénégal 🇸🇳</span>
          </div>
          <div className="mt-6">
            <p className="m-0 text-center text-xs font-semibold uppercase tracking-[.2em] text-slate-400">
              Ils nous accompagnent
            </p>
            <div className="yt-marquee-mask group mt-3 overflow-hidden">
              <div className="yt-marquee-track flex w-max animate-[yt-marquee_15s_linear_infinite] group-hover:[animation-play-state:paused]">
                {[0, 1].map((i) => (
                  <div
                    key={i}
                    className="flex shrink-0 items-center gap-2 pr-2"
                    aria-hidden={i === 1}
                  >
                    {partners.map((p) => (
                      <div
                        key={p.name}
                        className="flex h-14 w-[150px] flex-none items-center justify-center rounded-xl border border-slate-100 bg-white px-4 shadow-[0_1px_2px_rgba(2,16,43,.06)]"
                      >
                        <img
                          src={p.logo}
                          alt={p.name}
                          className="max-h-9 max-w-full object-contain"
                          onError={(e) => {
                            const img = e.currentTarget;
                            img.style.display = "none";
                            const next = img.nextElementSibling as HTMLElement | null;
                            if (next) next.style.display = "block";
                          }}
                        />
                        <span
                          style={{ display: "none" }}
                          className="text-center text-[11px] font-bold leading-[1.2] tracking-[.04em] text-slate-600"
                        >
                          {p.label}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TÉMOIGNAGES */}
      <section id="temoignages" className="bg-brand-soft2">
        <div className="mx-auto max-w-[1200px] px-6 py-24">
          <div className="mx-auto max-w-[680px] text-center">
            <h2 className="m-0 font-sora text-[length:clamp(1.55rem,5vw,2.375rem)] font-extrabold leading-[1.15]">
              Ils nous font confiance
            </h2>
            <p className="mt-4 text-[17px] text-slate-600">
              Des familles de la diaspora et des aînés racontent leur
              expérience avec Yittemaak.
            </p>
          </div>
          <div className="yt-marquee-mask group mt-14 overflow-hidden">
            <div className="yt-marquee-track flex w-max animate-[yt-marquee_40s_linear_infinite] group-hover:[animation-play-state:paused]">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="flex shrink-0 items-stretch gap-6 pr-6"
                  aria-hidden={i === 1}
                >
                  {testimonials.map((t) => (
                    <div
                      key={t.name}
                      className="flex w-[340px] flex-none flex-col rounded-2xl border border-slate-100 bg-white p-8 shadow-[0_1px_3px_rgba(2,16,43,.05)]"
                    >
                      <Quote className="h-8 w-8 text-brand-blue opacity-40" />
                      <p className="mt-4 flex-1 italic leading-[1.65] text-slate-700">
                        {t.quote}
                      </p>
                      <div className="mt-6 flex items-center gap-3 border-t border-slate-100 pt-6">
                        <img
                          src={t.photo}
                          alt={t.name}
                          className="h-12 w-12 flex-none rounded-full object-cover shadow-[0_0_0_2px_#EEF4FB]"
                        />
                        <div>
                          <p className="m-0 text-sm font-bold">{t.name}</p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {t.place}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* MISSION */}
      <section className="border-t border-[#E8EFF8] bg-brand-soft2">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-6 py-16 sm:py-24 lg:grid-cols-2 lg:gap-12">
          <div>
            <h2 className="m-0 font-sora text-[length:clamp(1.45rem,4.5vw,2.125rem)] font-extrabold leading-[1.2]">
              Une mission portée par Aïssatou,
              <br />
              fondatrice de Yittemaak.
            </h2>
            <p className="mt-6 text-lg leading-[1.6] text-slate-600">
              Issue de la diaspora, Aïssatou a vécu de près la difficulté de
              veiller sur ses proches à distance. Elle a fondé Yittemaak pour
              offrir aux familles ce qui leur manquait : une présence médicale
              de confiance, près des aînés.
            </p>
            <div className="mt-6 flex items-center gap-2 text-sm font-medium text-brand-blue">
              <Users className="h-4 w-4" />
              Soutenue par HEC Stand Up · Station F · Ticket for Change
            </div>
          </div>
          <div className="flex flex-col">
            <div className="aspect-video w-full overflow-hidden rounded-3xl shadow-[0_12px_24px_-8px_rgba(2,16,43,.18)]">
              <iframe
                className="h-full w-full"
                src="https://www.youtube-nocookie.com/embed/uclSt9pSG58"
                title="Présentation Yittemaak"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
              />
            </div>
            <a
              href="https://calendly.com/aissatou-kobar-pro/30min?month=2026-07"
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-gold px-6 py-[15px] text-sm font-semibold text-white no-underline"
            >
              <CalendarCheck className="h-5 w-5" />
              Prenez rendez-vous avec nous
            </a>
          </div>
        </div>
      </section>

      {/* MÉDECINS */}
      <section className="mx-auto max-w-[1200px] px-6 py-24">
        <div className="mx-auto max-w-[720px] text-center">
          <h2 className="m-0 font-sora text-[length:clamp(1.45rem,4.5vw,2.125rem)] font-extrabold leading-[1.2]">
            Nous choisissons nos médecins avec exigence{" "}
            <span className="text-brand-blue">
              pour que vos parents soient entre de bonnes mains.
            </span>
          </h2>
          <p className="mt-6 text-[17px] text-slate-600">
            Nous sommes partis des plaintes des aînés : ne pas se sentir
            écoutés, mal suivis, parfois négligés. Nous avons développé des
            critères de sélection exigeants pour y répondre.
          </p>
        </div>
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-brand-rose p-8">
            <h3 className="m-0 font-sora text-lg font-bold">
              Les douleurs des aînés
            </h3>
            <div className="mt-5 flex flex-col gap-3 text-slate-700">
              {pains.map((p) => (
                <div key={p} className="flex items-start gap-3">
                  <span className="mt-2 h-2 w-2 flex-none rounded-full bg-brand-red" />
                  <span>{p}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-brand-soft p-8">
            <h3 className="m-0 font-sora text-lg font-bold">
              Notre réponse : un médecin dédié
            </h3>
            <div className="mt-5 flex flex-col gap-3 text-slate-700">
              {answers.map((a) => (
                <div key={a} className="flex items-start gap-3">
                  <CheckCircle />
                  <span>{a}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6 flex items-start gap-4 rounded-2xl bg-brand-soft p-6">
          <div className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-brand-blue">
            <ShieldCheck className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="m-0 text-xs font-bold uppercase tracking-[.2em] text-brand-blue">
              Tiers de confiance
            </p>
            <p className="mt-1 leading-[1.6] text-slate-700">
              <span className="font-bold">
                Yittemaak garantit la qualité du suivi.
              </span>{" "}
              La transmission d'un rapport médical après chaque visite fait
              partie intégrante de nos standards de qualité et de notre
              engagement envers les familles.
            </p>
          </div>
        </div>
      </section>

      {/* ACCOMPAGNEMENT */}
      <section className="mx-auto max-w-[1200px] px-6 py-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-12">
          <div>
            <h2 className="m-0 font-sora text-[length:clamp(1.75rem,6vw,2.75rem)] font-extrabold leading-[1.1] tracking-[-0.02em]">
              Un accompagnement médical complet, à distance ou sur place.
            </h2>
            <p className="mt-6 max-w-[520px] text-lg leading-[1.6] text-slate-600">
              Choisissez la formule qui correspond à la situation de votre
              proche. Notre équipe vous guide à chaque étape.
            </p>
            <Link
              href="/tarifs"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-brand-blue px-[26px] py-[15px] text-sm font-semibold text-white no-underline"
            >
              Prendre soin de mes parents <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="flex justify-center">
            <div className="relative flex h-80 w-80 items-center justify-center rounded-3xl bg-brand-soft2 p-6">
              <img
                src="/assets/africa-outline.png"
                alt="Carte de l'Afrique"
                className="h-full w-full object-contain"
              />
              <div className="absolute left-[19%] top-[34%] flex items-center gap-2">
                <span className="relative flex h-4 w-4">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-blue opacity-50" />
                  <span className="relative inline-flex h-4 w-4 rounded-full bg-brand-blue shadow-[0_0_0_4px_#fff]" />
                </span>
                <span className="rounded-full bg-brand-blue px-3 py-1 text-xs font-bold text-white shadow-[0_1px_3px_0_rgb(0_0_0/.1),0_1px_2px_-1px_rgb(0_0_0/.1)]">
                  Dakar
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div
              key={f.title}
              className="flex items-start gap-4 rounded-2xl border border-slate-100 bg-white p-6 shadow-[0_1px_3px_rgba(2,16,43,.05)]"
            >
              <div className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-brand-soft">
                {f.icon}
              </div>
              <div>
                <h3 className="m-0 font-sora text-[17px] font-bold">
                  {f.title}
                </h3>
                <p className="mt-1 text-sm leading-[1.5] text-slate-600">
                  {f.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* BIEN-ÊTRE */}
      <section id="bien-etre" className="relative overflow-hidden bg-[#0a1c3a]">
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 1200 700"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M-50 130 C 250 40, 500 220, 780 140 S 1150 60, 1300 160"
            fill="none"
            stroke="#ead794"
            strokeWidth="1.5"
            opacity="0.18"
          />
          <path
            d="M-50 560 C 300 640, 620 480, 900 580 S 1200 640, 1300 560"
            fill="none"
            stroke="#3b6fb5"
            strokeWidth="1.5"
            opacity="0.3"
          />
        </svg>
        <div className="relative mx-auto max-w-[1100px] px-6 py-16">
          <div className="mx-auto max-w-[560px] text-center">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#ead794]/60 bg-[#ead794]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-[.18em] text-[#f2e3a9]">
              ✨ Bientôt disponible
            </span>
            <h2 className="m-0 mt-4 font-sora text-[length:clamp(1.3rem,3.5vw,1.75rem)] font-extrabold leading-[1.2] text-white">
              Bien-être senior :{" "}
              <em className="italic text-[#f2e3a9]">bien vieillir, entouré.</em>
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-slate-300">
              Prendre soin, ce n'est pas seulement soigner. Nous réunissons des
              intervenants de confiance pour le corps, le lien et la dignité de
              vos proches — au quotidien.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {wellbeing.map((w) => (
              <div
                key={w.title}
                className="rounded-xl border border-white/10 bg-white/[0.05] p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-lg"
                    aria-hidden="true"
                  >
                    {w.emoji}
                  </div>
                  <span className="rounded-full border border-[#ead794]/50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[.12em] text-[#f2e3a9]">
                    {w.tag}
                  </span>
                </div>
                <h3 className="m-0 mt-4 font-sora text-[15px] font-bold text-white">
                  {w.title}
                </h3>
                <p className="mt-1.5 text-[13px] leading-[1.6] text-slate-300">
                  {w.text}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-10 text-center text-[15px] italic text-slate-300">
            Un besoin particulier ? Nous composerons l'accompagnement sur
            mesure.
          </p>
          <div className="mt-4 flex justify-center">
            <span
              className="inline-flex cursor-not-allowed items-center gap-2 rounded-full bg-brand-gold px-5 py-2.5 text-[13px] font-semibold text-brand-navy opacity-90"
              title="Bientôt disponible"
            >
              Composer un accompagnement — bientôt
            </span>
          </div>
          <p className="mt-3 text-center text-xs text-slate-400">
            Ces services arrivent prochainement, en priorité pour les familles
            déjà accompagnées.
          </p>
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="mx-auto max-w-[1200px] px-6 py-24 text-center">
        <h2 className="m-0 font-sora text-[length:clamp(1.7rem,5.5vw,2.625rem)] font-extrabold">
          Prenez soin des vôtres, depuis la France.
        </h2>
        <p className="mx-auto mt-6 max-w-[560px] text-[17px] leading-[1.6] text-slate-600">
          Parlez-nous de votre proche. Nous vous proposons un médecin de
          confiance et organisons la première visite sous quelques jours.
        </p>
        <div className="mt-8 flex justify-center">
          <Link
            href="/tarifs"
            className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-[26px] py-[15px] text-sm font-semibold text-white no-underline"
          >
            Prendre soin de mes parents <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 text-sm text-slate-600">
          <span className="inline-flex items-center gap-2">
            <MapPin className="h-4 w-4 text-brand-blue" /> Paris · Dakar
          </span>
          <span className="h-1 w-1 rounded-full bg-slate-300" />
          <span>Réponse sous 24h ouvrées</span>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
