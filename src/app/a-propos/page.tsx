import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe, Users } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Yittemaak — Proches malgré tout",
};

const team = [
  {
    name: "Aïssatou Kobar",
    role: "Fondatrice",
    photo: "/assets/aissatou-kobar.jpg",
    bio: "Aïssatou Kobar est la fondatrice de Yittemaak. Le projet est né d'une expérience personnelle marquante. Confrontée à la distance, elle a compris les difficultés que vivent de nombreuses familles de la diaspora pour accompagner leurs proches restés au pays. Yittemaak a été créé pour réduire cette distance, offrir une meilleure visibilité sur le parcours de soins et permettre aux familles de rester sereines et impliquées dans le suivi de leurs proches.",
  },
  {
    name: "Dr Diallo",
    role: "Diabétologue & urgentiste",
    photo: "/assets/dr-diallo.jpg",
    bio: "Le Dr Diallo cumule plus de 15 années d'expérience au contact direct des patients. Témoin chaque jour des difficultés des personnes âgées et de leurs familles, il est convaincu qu'un accompagnement précoce et mieux coordonné permet de mieux vieillir tout en préservant la qualité de vie. Selon lui, une prévention efficace pourrait réduire significativement les hospitalisations tardives, estimées à près de 30 %.",
  },
  {
    name: "Dr Thiam",
    role: "Neurochirurgien",
    photo: "/assets/dr-thiam.jpg",
    bio: "Après une riche carrière en France, le Dr Thiam, neurochirurgien expérimenté, a choisi de revenir au Sénégal pour mettre son savoir-faire au service de ses compatriotes. Profondément conscient des réalités vécues par la diaspora, il a rejoint Yittemaak avec conviction afin de participer à la construction d'un service de proximité, fiable et humain, dédié aux Sénégalais d'ici et d'ailleurs.",
  },
];

export default function AProposPage() {
  return (
    <div>
      <SiteHeader />

      <section className="mx-auto max-w-[900px] px-6 py-16 text-center">
        <h1 className="m-0 font-sora text-[length:clamp(1.625rem,5vw,2.5rem)] font-extrabold">
          À propos de <span className="text-brand-blue">Yittemaak</span>
        </h1>
        <p className="mx-auto mt-4 max-w-[620px] text-[17px] leading-[1.6] text-slate-600">
          Nous rapprochons les familles de la diaspora de leurs proches restés
          au Sénégal, grâce à un accompagnement médical humain, fiable et
          exigeant.
        </p>
      </section>

      <section className="bg-brand-soft2">
        <div className="mx-auto grid max-w-[1100px] grid-cols-1 items-center gap-10 px-6 py-20 md:grid-cols-2">
          <div>
            <p className="m-0 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[.18em] text-brand-blue">
              <Globe className="h-3.5 w-3.5" /> Notre mission
            </p>
            <h2 className="mt-3 font-sora text-[length:clamp(1.375rem,4vw,1.875rem)] font-extrabold leading-[1.2]">
              Offrir aux parents restés au pays les soins qu'ils méritent.
            </h2>
            <p className="mt-5 text-[15px] leading-[1.7] text-slate-600">
              Yittemaak naît d'un constat simple : la distance rend angoissante
              la surveillance médicale de nos proches. Notre mission est de
              transformer cette inquiétude en tranquillité, en mettant à
              disposition des familles des médecins qualifiés et bienveillants
              au Sénégal.
            </p>
            <p className="mt-3 text-[15px] leading-[1.7] text-slate-600">
              Chaque visite à domicile est l'occasion d'écouter, d'examiner, de
              rassurer et de transmettre. Nous croyons que le lien familial ne
              doit pas être fragilisé par des milliers de kilomètres.
            </p>
          </div>
          <div className="rounded-3xl bg-brand-blue p-8 text-white shadow-[0_20px_40px_-16px_rgba(0,88,191,.5)]">
            <Globe className="h-7 w-7" />
            <h3 className="mt-4 font-sora text-[20px] font-bold">
              Proches malgré tout
            </h3>
            <p className="mt-2 text-[15px] leading-[1.6] text-white/85">
              Notre slogan exprime une conviction : l'éloignement géographique
              ne doit pas rimer avec absence de soins. Nous sommes le pont
              entre la famille de la diaspora et la santé de l'aîné au pays.
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-6 py-20">
        <div className="text-center">
          <p className="m-0 flex items-center justify-center gap-1.5 text-xs font-bold uppercase tracking-[.18em] text-brand-blue">
            <Users className="h-3.5 w-3.5" /> L'équipe
          </p>
          <h2 className="mt-3 font-sora text-[length:clamp(1.375rem,4vw,1.875rem)] font-extrabold">
            Un projet porté par des convictions partagées
          </h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {team.map((m) => (
            <div
              key={m.name}
              className="flex flex-col rounded-2xl border border-slate-100 bg-white p-6 shadow-[0_1px_3px_rgba(2,16,43,.05)]"
            >
              <img
                src={m.photo}
                alt={m.name}
                className="h-56 w-full rounded-xl object-cover object-top"
              />
              <h3 className="mt-4 text-center font-sora text-[18px] font-bold">
                {m.name}
              </h3>
              <p className="mt-0.5 text-center text-sm font-semibold text-brand-blue">
                {m.role}
              </p>
              <p className="mt-3 text-[13px] leading-[1.6] text-slate-600">
                {m.bio}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1100px] px-6 pb-20 text-center">
        <div className="rounded-3xl bg-brand-soft px-6 py-12">
          <h2 className="m-0 font-sora text-[28px] font-extrabold">
            Prenez soin des vôtres, depuis l'étranger.
          </h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-full bg-brand-blue px-[26px] py-[14px] text-sm font-semibold text-white no-underline"
            >
              Prendre soin de mes parents <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/tarifs"
              className="inline-flex items-center gap-2 rounded-full border-2 border-brand-blue bg-white px-[26px] py-[14px] text-sm font-semibold text-brand-blue no-underline"
            >
              Trouver mon forfait
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
