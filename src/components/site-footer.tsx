import Link from "next/link";
import { Linkedin, Mail } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-slate-100">
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-6 px-6 py-10">
        <Link href="/" className="flex items-center gap-2.5 no-underline">
          <img
            src="/assets/yittemaak-logo.png"
            alt="Yittemaak"
            className="h-11 w-auto"
          />
        </Link>
        <div className="flex items-center gap-3">
          <a
            href="https://www.linkedin.com"
            target="_blank"
            rel="noreferrer"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-brand-blue no-underline"
          >
            <Linkedin className="h-4 w-4" />
          </a>
          <a
            href="mailto:aissatou.kobar@yittemaak.com"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 no-underline"
          >
            <Mail className="h-4 w-4 text-brand-blue" />
            aissatou.kobar@yittemaak.com
          </a>
        </div>
        <p className="m-0 text-sm text-slate-500">© 2026 Yittemaak</p>
      </div>
    </footer>
  );
}
