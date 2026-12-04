import { ArrowLeft, LoaderCircle } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BrandLogoMark } from '@/components/landing/BrandLogoMark';
import { PageLoadStatus } from '@/components/shared/PageLoadStatus';

export function AuthLayout({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <main className="landing-page min-h-dvh bg-[#F6F7F9] px-4 py-8 sm:px-6 sm:py-14">
      <div className="mx-auto w-full max-w-md">
        <Link to="/" className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-md px-1 text-sm font-semibold text-slate-600 hover:text-blue-700">
          <ArrowLeft size={16} aria-hidden="true" /> Back to home
        </Link>
        <section aria-labelledby="auth-title" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <BrandLogoMark />
          <h1 id="auth-title" className="mt-5 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{title}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
          <div className="mt-5 space-y-4">{children}</div>
        </section>
      </div>
    </main>
  );
}

export function SessionSpinner() {
  return (
    <PageLoadStatus>
      <main className="grid min-h-dvh place-items-center bg-[#F6F7F9] p-5">
        <p role="status" className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-800">
          <LoaderCircle size={18} className="motion-safe:animate-spin" aria-hidden="true" /> Checking your session…
        </p>
      </main>
    </PageLoadStatus>
  );
}
