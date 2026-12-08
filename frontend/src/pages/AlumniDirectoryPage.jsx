import React, { useEffect, useState } from "react";

import { Link } from "react-router-dom";

import {
  Search,
  Users,
  Linkedin,
  Github,
  Globe,
  MapPin,
  Phone,
  ArrowLeft,
  Loader2,
} from "lucide-react";

import api from "../services/api";

export default function AlumniDirectoryPage() {

  const [alumni, setAlumni] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // LOAD ALUMNI DIRECTORY
  // ==========================================

  useEffect(() => {

    let active = true;

    async function loadAlumni() {

      try {

        const response = await api.get("/alumni/public");

        if (active) {
          setAlumni(response.data.items || []);
        }

      } catch (err) {

        if (active) {
          setError("Unable to load the alumni directory.");
        }

      } finally {

        if (active) setLoading(false);

      }
    }

    loadAlumni();

    return () => {
      active = false;
    };

  }, []);

  // ==========================================
  // SEARCH AND FILTER ALUMNI
  // ==========================================

  const filtered = alumni.filter((person) => {

    const text = [
      person.name_title,
      person.full_name,
      person.professional_title,
      person.city,
      person.country,
      ...(person.skills || []),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return text.includes(search.trim().toLowerCase());

  });

  // ==========================================
  // VALIDATE EXTERNAL LINKS
  // ==========================================

  const safeUrl = (value) => {

    if (!value) return null;

    try {

      const url = new URL(value);

      return ["http:", "https:"].includes(url.protocol)
        ? url.href
        : null;

    } catch {

      return null;

    }
  };

  // ==========================================
  // PAGE INTERFACE
  // ==========================================

  return (

    <div className="min-h-screen bg-[#F5F3F0]">

      {/* =====================================
          PAGE HEADER
      ====================================== */}

      <header className="border-b-4 border-[#D4AF37]
                   bg-[#304500] px-6 py-4
                   md:py-5 text-white">

        <div className="mx-auto max-w-7xl">
      
          <Link
            to="/"
            className="inline-flex items-center gap-2
                       text-sm font-medium
                       text-[#E9CA65]
                       transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
      
            Orbal Digital Academy
      
          </Link>
      
          <div className="mt-3 flex items-center gap-3">
      
            <div className="rounded-lg bg-white/10 p-2">
      
              <Users className="h-7 w-7 text-[#E9CA65]" />
      
            </div>
      
            <h1 className="text-2xl md:text-3xl
                           font-bold text-white">
      
              Alumni Directory
      
            </h1>
      
          </div>
      
          <p className="mt-2 text-sm md:text-base
                        text-[#F3EDD8]">
      
            Connect with graduates of Orbal Digital Academy.
      
          </p>
      
          <div className="mt-3 h-1 w-20 rounded-full
                          bg-[#D4AF37]"
          />
      
        </div>
      
      </header>

      {/* =====================================
          MAIN CONTENT
      ====================================== */}

      <main className="mx-auto max-w-7xl px-4
                       py-10 md:px-6">

        {/* SEARCH BAR */}

        <div className="mb-6 flex items-center gap-3
                        rounded-xl border
                        border-[#D8CDAF]
                        bg-white px-4 py-4
                        shadow-sm
                        transition
                        focus-within:border-[#D4AF37]
                        focus-within:ring-2
                        focus-within:ring-[#D4AF37]/30">

          <Search className="h-5 w-5
                             flex-shrink-0
                             text-[#304500]"
          />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search alumni by name, skills, profession or location..."
            aria-label="Search alumni"
            className="w-full bg-transparent
                       text-[#304500]
                       placeholder:text-[#756B60]
                       outline-none"
          />

        </div>

        {/* =====================================
            ALUMNI COUNT
        ====================================== */}

        {!loading && !error && (

          <div className="mb-6 flex flex-wrap
                          items-center justify-between
                          gap-3">

            <p className="text-sm text-[#756B60]">

              Showing{" "}

              <strong className="text-[#304500]">
                {filtered.length}
              </strong>

              {" "}of{" "}

              <strong className="text-[#304500]">
                {alumni.length}
              </strong>

              {" "}alumni

            </p>

            {search && (

              <button
                type="button"
                onClick={() => setSearch("")}
                className="rounded-lg
                           border border-[#D4AF37]
                           bg-[#F8F1D8]
                           px-4 py-2
                           text-sm font-medium
                           text-[#304500]
                           transition
                           hover:bg-[#D4AF37]"
              >

                Clear Search

              </button>

            )}

          </div>

        )}

        {/* =====================================
            LOADING STATE
        ====================================== */}

        {loading && (

          <div
            role="status"
            className="flex flex-col items-center
                       justify-center rounded-xl
                       border border-[#E5DFD0]
                       bg-white p-12 shadow-sm"
          >

            <Loader2
              className="h-10 w-10 animate-spin
                         text-[#D4AF37]"
            />

            <p className="mt-4 text-[#756B60]">

              Loading alumni directory...

            </p>

          </div>

        )}

        {/* =====================================
            ERROR MESSAGE
        ====================================== */}

        {error && (

          <p
            role="alert"
            className="rounded-lg border
                       border-red-200
                       bg-red-50 p-4 text-red-700"
          >

            {error}

          </p>

        )}

        {/* =====================================
            EMPTY DIRECTORY OR SEARCH RESULTS
        ====================================== */}

        {!loading && !error && filtered.length === 0 && (

          <div className="rounded-xl
                          border border-[#E5DFD0]
                          bg-white p-10
                          text-center shadow-sm">

            <div className="mx-auto mb-4 flex
                            h-20 w-20 items-center
                            justify-center rounded-full
                            bg-[#F8F1D8]">

              <Users className="h-10 w-10
                                text-[#304500]"
              />

            </div>

            <h2 className="text-xl font-bold
                           text-[#304500]">

              {search.trim()
                ? "No Matching Alumni"
                : "Alumni Directory"}

            </h2>

            <p className="mt-3 text-[#756B60]">

              {search.trim()
                ? "No alumni match your search."
                : "No public alumni profiles are available yet."}

            </p>

            {search.trim() && (

              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-5 rounded-lg
                           bg-[#D4AF37]
                           px-6 py-3
                           font-medium
                           text-[#243300]
                           transition
                           hover:bg-[#C5A028]"
              >

                Clear Search

              </button>

            )}

          </div>

        )}

        {/* =====================================
            ALUMNI PROFILE CARDS
        ====================================== */}

        {!loading && !error && filtered.length > 0 && (

          <div className="grid gap-6
                          md:grid-cols-2
                          lg:grid-cols-3">

            {filtered.map((person) => (

              <article
                key={person.user_id}
                className="group flex flex-col
                           overflow-hidden
                           rounded-xl border
                           border-[#E5DFD0]
                           bg-white shadow-sm
                           transition-all duration-300
                           hover:border-[#D4AF37]
                           hover:shadow-lg"
              >

                {/* GOLD TOP BORDER */}

                <div className="h-1.5
                                bg-gradient-to-r
                                from-[#304500]
                                via-[#D4AF37]
                                to-[#304500]"
                />

                <div className="flex flex-1 flex-col p-5">

                  {/* =================================
                      ALUMNI HEADER
                  ================================== */}

                  <div className="flex items-start gap-4">

                    {/* PROFILE PICTURE */}

                    <div className="h-24 w-24
                                    flex-shrink-0
                                    overflow-hidden
                                    rounded-xl border-2
                                    border-[#D4AF37]
                                    bg-[#F8F1D8]">

                      {person.profile_image_url ? (

                        <img
                          src={person.profile_image_url}
                          alt={`${person.full_name || "Alumnus"} profile`}
                          className="h-full w-full
                                     object-cover"
                          loading="lazy"
                        />

                      ) : (

                        <div className="flex h-full w-full
                                        items-center
                                        justify-center
                                        text-3xl font-bold
                                        text-[#304500]">

                          {(person.full_name || "A")
                            .charAt(0)
                            .toUpperCase()}

                        </div>

                      )}

                    </div>

                    {/* =================================
                        ALUMNI PERSONAL DETAILS
                    ================================== */}

                    <div className="min-w-0 flex-1">

                      {/* TITLE AND FULL NAME */}

                      <h2 className="break-words
                                     text-lg font-bold
                                     leading-tight
                                     text-[#304500]">

                        {[
                          person.name_title,
                          person.full_name,
                        ]
                          .filter(Boolean)
                          .join(" ") || "ODA Alumnus"}

                      </h2>

                      {/* PROFESSIONAL TITLE */}

                      {person.professional_title && (

                        <p className="mt-2 text-sm
                                      font-semibold
                                      text-[#8A6D13]">

                          {person.professional_title}

                        </p>

                      )}

                      {/* CITY AND COUNTRY */}

                      {(person.city || person.country) && (

                        <div className="mt-2 flex
                                        items-start gap-2
                                        text-sm
                                        text-[#756B60]">

                          <MapPin
                            className="mt-0.5 h-4 w-4
                                       flex-shrink-0
                                       text-[#8A6D13]"
                          />

                          <span>

                            {[person.city, person.country]
                              .filter(Boolean)
                              .join(", ")}

                          </span>

                        </div>

                      )}

                      {/* PHONE NUMBER */}

                      {person.phone_number && (

                        <div className="mt-2 flex
                                        items-start gap-2
                                        text-sm
                                        text-[#756B60]">

                          <Phone
                            className="mt-0.5 h-4 w-4
                                       flex-shrink-0
                                       text-[#8A6D13]"
                          />

                          <span className="break-all">

                            {person.phone_number}

                          </span>

                        </div>

                      )}

                    </div>

                  </div>

                  {/* =================================
                      PROFESSIONAL SKILLS
                  ================================== */}

                  {person.skills?.length > 0 && (

                    <div className="mt-5">

                      <h3 className="mb-2 text-xs
                                     font-semibold
                                     uppercase tracking-wide
                                     text-[#756B60]">

                        Professional Skills

                      </h3>

                      <div className="flex flex-wrap gap-2">

                        {person.skills.map((skill, index) => (

                          <span
                            key={`${skill}-${index}`}
                            className="rounded-full
                                       border
                                       border-[#E8DCB2]
                                       bg-[#F8F1D8]
                                       px-3 py-1
                                       text-xs font-medium
                                       text-[#304500]"
                          >

                            {skill}

                          </span>

                        ))}

                      </div>

                    </div>

                  )}

                  {/* =================================
                      SOCIAL MEDIA AND PORTFOLIO LINKS
                  ================================== */}

                  {(safeUrl(person.linkedin_url) ||
                    safeUrl(person.github_url) ||
                    safeUrl(person.portfolio_url)) && (

                    <div className="mt-auto pt-5">

                      <div className="border-t
                                      border-[#E5DFD0]
                                      pt-4">

                        <p className="mb-3 text-xs
                                      font-semibold
                                      uppercase
                                      tracking-wide
                                      text-[#756B60]">

                          Connect

                        </p>

                        <div className="flex flex-wrap gap-3">

                          {/* LINKEDIN */}

                          {safeUrl(person.linkedin_url) && (

                            <a
                              href={safeUrl(person.linkedin_url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="LinkedIn profile"
                              title="LinkedIn profile"
                              className="flex h-10 w-10
                                         items-center
                                         justify-center
                                         rounded-lg
                                         border
                                         border-[#E8DCB2]
                                         bg-[#F8F1D8]
                                         text-[#304500]
                                         transition
                                         hover:bg-[#D4AF37]
                                         hover:border-[#D4AF37]"
                            >

                              <Linkedin className="h-5 w-5" />

                            </a>

                          )}

                          {/* GITHUB */}

                          {safeUrl(person.github_url) && (

                            <a
                              href={safeUrl(person.github_url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="GitHub profile"
                              title="GitHub profile"
                              className="flex h-10 w-10
                                         items-center
                                         justify-center
                                         rounded-lg
                                         border
                                         border-[#E8DCB2]
                                         bg-[#F8F1D8]
                                         text-[#304500]
                                         transition
                                         hover:bg-[#D4AF37]
                                         hover:border-[#D4AF37]"
                            >

                              <Github className="h-5 w-5" />

                            </a>

                          )}

                          {/* PORTFOLIO WEBSITE */}

                          {safeUrl(person.portfolio_url) && (

                            <a
                              href={safeUrl(person.portfolio_url)}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Portfolio website"
                              title="Portfolio website"
                              className="flex h-10 w-10
                                         items-center
                                         justify-center
                                         rounded-lg
                                         border
                                         border-[#E8DCB2]
                                         bg-[#F8F1D8]
                                         text-[#304500]
                                         transition
                                         hover:bg-[#D4AF37]
                                         hover:border-[#D4AF37]"
                            >

                              <Globe className="h-5 w-5" />

                            </a>

                          )}

                        </div>

                      </div>

                    </div>

                  )}

                </div>

              </article>

            ))}

          </div>

        )}

        {/* =====================================
            BACK TO HOMEPAGE
        ====================================== */}

        <div className="mt-12 flex justify-center">

          <Link
            to="/"
            className="inline-flex items-center
                       justify-center gap-2
                       rounded-lg
                       bg-[#D4AF37]
                       px-6 py-3
                       font-semibold
                       text-[#243300]
                       shadow-sm
                       transition
                       hover:bg-[#C5A028]"
          >

            <ArrowLeft className="h-4 w-4" />

            Back to Homepage

          </Link>

        </div>

      </main>

      {/* =====================================
          PAGE FOOTER
      ====================================== */}

      <footer className="border-t
                         border-[#D8CDAF]
                         bg-[#FAF8F1]
                         px-4 py-8 text-center">

        <p className="font-semibold
                      text-[#304500]">

          Orbal Digital Academy

        </p>

        <p className="mt-2 text-sm
                      text-[#756B60]">

          Connecting Graduates. Building Professional Networks.

        </p>

        <p className="mt-4 text-xs
                      text-[#756B60]">

          © {new Date().getFullYear()} Orbal Digital Academy.
          All rights reserved.

        </p>

      </footer>

    </div>

  );
}
