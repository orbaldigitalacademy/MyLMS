import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

export const POLICY_EMAIL = 'admin@orbalacademy.com';
export const POLICY_DATE = '14 December 2026';
const links = [
  ['/privacy-policy', 'Privacy Policy'],
  ['/terms-of-service', 'Terms of Service'],
  ['/data-deletion', 'Data Deletion'],
];
export function PolicySection({ title, children }) {
  return (
    <section className="space-y-3 border-b border-[#E5DFD0] pb-6 last:border-b-0">
      <h2 className="font-serif text-xl font-bold text-[#304500]">{title}</h2>
      <div className="space-y-3 leading-relaxed text-[#4B453C]">{children}</div>
    </section>
  );
}
export default function PolicyLayout({ title, intro, path, children }) {
  useEffect(() => {
    const previous = document.title;
    document.title = `${title} | Orbal Digital Academy`;
    window.scrollTo(0, 0);
    return () => { document.title = previous; };
  }, [title]);
  return (
    <div className="min-h-screen flex flex-col bg-[#F5F3F0]">
      <Navbar />
      <header className="border-b-4 border-[#D4AF37] bg-[#304500] px-4 py-9 md:py-12 text-white">
        <div className="mx-auto max-w-5xl">
          <Link to="/" className="text-sm underline text-white">Home</Link>
          <p className="mt-4 text-sm font-bold text-[#F8E4A1]">ORBAL DIGITAL ACADEMY · ODA LEADFLOW</p>
          <h1 className="mt-2 font-serif text-3xl md:text-4xl font-bold">{title}</h1>
          <p className="mt-3 max-w-3xl text-white/90">{intro}</p>
        </div>
      </header>
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-8 md:py-12">
        <nav aria-label="Policy pages" className="mb-6 flex flex-wrap gap-2">
          {links.map(([url, label]) => (
            <Link key={url} to={url} aria-current={path === url ? 'page' : undefined}
              className={`rounded-md border border-[#D8CDAF] px-4 py-2 text-sm font-semibold ${path === url ? 'bg-[#304500] text-white' : 'bg-white text-[#304500] hover:bg-[#F8F1D8]'}`}>
              {label}
            </Link>
          ))}
        </nav>
        <article className="rounded-xl border border-[#E5DFD0] bg-white p-5 md:p-10 space-y-7">
          <p className="text-sm text-[#756B60]">Effective date: {POLICY_DATE}</p>
          {children}
        </article>
      </main>
      <Footer />
    </div>
  );
}
