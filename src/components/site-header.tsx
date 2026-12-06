"use client";

import Link from "next/link";
import { useState } from "react";
import { HeartHandshake, Menu, Stethoscope, X } from "lucide-react";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="border-b border-slate-100">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-2 px-4 py-3 xl:gap-4 xl:px-6 xl:py-4">
        <Link
          href="/"
          onClick={close}
          className="flex shrink-0 items-center gap-2.5 no-underline xl:gap-[14px]"
        >
          <img
            src="/assets/yittemaak-logo.png"
            alt="Yittemaak"
            className="h-[42px] w-auto md:h-10 xl:h-[52px]"
          />
          <span className="hidden w-[82px] shrink-0 text-[11px] italic leading-5 text-slate-500 sm:block xl:w-[78px] xl:text-[13px] xl:leading-[1.5]">
            <span className="block">Proches</span>
            <span className="block">malgré tout</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-2 text-xs font-medium text-slate-700 md:flex lg:gap-3 lg:text-[13px] xl:gap-6 xl:text-sm">
          <Link href="/" className="whitespace-nowrap text-slate-700 no-underline">
            Accueil
          </Link>
          <Link
            href="/a-propos"
            className="whitespace-nowrap text-slate-700 no-underline"
          >
            À propos
          </Link>
          <Link
            href="/#bien-etre"
            className="inline-flex items-center gap-1.5 whitespace-nowrap text-slate-700 no-underline"
          >
            Bien-être
            <span className="rounded-full bg-brand-gold/15 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[.06em] text-[#9A7E2E] xl:px-2 xl:text-[10px]">
              Bientôt
            </span>
          </Link>
          <Link
            href="/tarifs"
            className="whitespace-nowrap text-slate-700 no-underline"
          >
            Tarifs
          </Link>
          <Link
            href="/#temoignages"
            className="whitespace-nowrap text-slate-700 no-underline"
          >
            Témoignages
          </Link>
        </nav>

        <div className="flex items-center gap-1.5 xl:gap-3">
          <Link
            href="/devenir-aidant"
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-brand-blue px-2.5 py-2 text-xs font-semibold text-brand-blue no-underline lg:inline-flex xl:gap-2 xl:px-[18px] xl:py-[9px] xl:text-sm"
          >
            <HeartHandshake className="h-3.5 w-3.5 xl:h-4 xl:w-4" />
            Vous êtes aidant ?
          </Link>
          <Link
            href="/soignants"
            className="hidden items-center gap-1.5 whitespace-nowrap rounded-full border-2 border-brand-blue px-2.5 py-2 text-xs font-semibold text-brand-blue no-underline lg:inline-flex xl:gap-2 xl:px-[18px] xl:py-[9px] xl:text-sm"
          >
            <Stethoscope className="h-3.5 w-3.5 xl:h-4 xl:w-4" />
            Vous êtes soignant ?
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-brand-blue px-2.5 py-2 text-xs font-semibold text-white no-underline xl:gap-2 xl:px-[18px] xl:py-[9px] xl:text-sm"
          >
            Se connecter
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={open}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-slate-100 px-6 py-4 md:hidden">
          <div className="flex flex-col gap-1 text-sm font-medium text-slate-700">
            <Link
              href="/"
              onClick={close}
              className="rounded-lg px-2 py-2.5 no-underline hover:bg-brand-soft"
            >
              Accueil
            </Link>
            <Link
              href="/a-propos"
              onClick={close}
              className="rounded-lg px-2 py-2.5 no-underline hover:bg-brand-soft"
            >
              À propos
            </Link>
            <Link
              href="/#bien-etre"
              onClick={close}
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-2.5 no-underline hover:bg-brand-soft"
            >
              Bien-être
              <span className="rounded-full bg-brand-gold/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[.06em] text-[#9A7E2E]">
                Bientôt
              </span>
            </Link>
            <Link
              href="/tarifs"
              onClick={close}
              className="rounded-lg px-2 py-2.5 no-underline hover:bg-brand-soft"
            >
              Tarifs
            </Link>
            <Link
              href="/#temoignages"
              onClick={close}
              className="rounded-lg px-2 py-2.5 no-underline hover:bg-brand-soft"
            >
              Témoignages
            </Link>
          </div>
          <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-4">
            <Link
              href="/devenir-aidant"
              onClick={close}
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-brand-blue px-[18px] py-[9px] text-sm font-semibold text-brand-blue no-underline"
            >
              <HeartHandshake className="h-4 w-4" />
              Vous êtes aidant ?
            </Link>
            <Link
              href="/soignants"
              onClick={close}
              className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-brand-blue px-[18px] py-[9px] text-sm font-semibold text-brand-blue no-underline"
            >
              <Stethoscope className="h-4 w-4" />
              Vous êtes soignant ?
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
