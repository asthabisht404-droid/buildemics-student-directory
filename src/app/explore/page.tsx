
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";

type Student = {
  id: string;
  full_name: string;
  college: string | null;
  headline: string | null;
  bio: string | null;
  skills: string[] | null;
  research_interests: string[] | null;
  is_featured: boolean | null;
};

const themes = [
  { bg: "bg-[#E8DEFF]", color: "text-[#5C1FD0]", symbol: "✳" },
  { bg: "bg-[#F9E5EB]", color: "text-[#A13F68]", symbol: "◒" },
  { bg: "bg-[#DCEDE6]", color: "text-[#267452]", symbol: "⌁" },
  { bg: "bg-[#FBEBD6]", color: "text-[#A66A20]", symbol: "✦" },
];

export default function ExplorePage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStudents() {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "id, full_name, college, headline, bio, skills, research_interests, is_featured"
        )
        .eq("is_public", true)
        .order("is_featured", { ascending: false })
        .order("full_name");

      if (!error && data) {
        setStudents(data as Student[]);
      } else if (error) {
        console.error(error);
      }

      setLoading(false);
    }

    loadStudents();
  }, []);

  const interests = Array.from(
    new Set(
      students.flatMap((student) => student.research_interests || [])
    )
  ).sort();

  const filteredStudents = students.filter((student) => {
    const text = [
      student.full_name,
      student.college,
      student.headline,
      student.bio,
      ...(student.skills || []),
      ...(student.research_interests || []),
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = text.includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" ||
      (student.research_interests || []).includes(filter);

    return matchesSearch && matchesFilter;
  });

  return (
    <main className="min-h-screen bg-[#F1F5F6] text-[#252829]">

      {/* Navigation */}
      <nav className="sticky top-0 z-50 border-b border-black/10 bg-[#F1F5F6]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-5 sm:px-10 lg:px-14">
          <Link href="/" className="text-[25px] font-black tracking-[-1.5px]">
            buildemics<span className="text-[#5C1FD0]">.</span>
          </Link>

          <div className="hidden items-center gap-8 text-[13px] font-semibold md:flex">
            <Link href="/" className="transition hover:text-[#5C1FD0]">
              Home
            </Link>
            <a href="#directory" className="text-[#5C1FD0]">
              Directory
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden px-3 py-3 text-[13px] font-bold hover:text-[#5C1FD0] sm:block"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="bg-[#5C1FD0] px-5 py-3 text-[12px] font-bold text-white transition hover:bg-[#2F1AA3]"
            >
              Join Buildemics ↗
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#252829] px-6 py-20 text-white sm:px-10 sm:py-28 lg:px-14">
        <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-[#5C1FD0] opacity-40 blur-3xl" />

        <div className="relative mx-auto max-w-[1440px]">
          <div className="mb-8 flex items-center gap-3">
            <span className="h-[2px] w-9 bg-[#BA8CEE]" />
            <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#BA8CEE]">
              The people behind the ideas
            </p>
          </div>

          <div className="grid items-end gap-10 lg:grid-cols-[1fr_0.55fr]">
            <h1 className="text-5xl font-black leading-[0.98] tracking-[-3px] sm:text-7xl lg:text-[94px] lg:tracking-[-6px]">
              FIND YOUR
              <br />
              <span className="text-[#BA8CEE]">NEXT</span> INSPIRATION.
            </h1>

            <div className="pb-2">
              <p className="max-w-md text-sm leading-7 text-gray-300 sm:text-base">
                Discover curious minds, ambitious researchers and students
                turning ideas into meaningful projects.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <span className="border border-white/20 px-4 py-2 text-[11px] font-bold text-[#BA8CEE]">
                  DISCOVER
                </span>
                <span className="border border-white/20 px-4 py-2 text-[11px] font-bold">
                  CONNECT
                </span>
                <span className="border border-white/20 px-4 py-2 text-[11px] font-bold">
                  CREATE
                </span>
              </div>
            </div>
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-5 border-t border-white/20 pt-7">
            <p className="text-xs font-bold uppercase tracking-[0.15em] text-gray-300">
              Student research directory
            </p>
            <p className="text-sm font-bold text-[#BA8CEE]">
              {loading ? "Loading community..." : `${students.length} public profiles`}
            </p>
          </div>
        </div>
      </section>

      {/* Directory */}
      <section id="directory" className="px-6 py-20 sm:px-10 lg:px-14 lg:py-28">
        <div className="mx-auto max-w-[1440px]">

          <div className="mb-10">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#5C1FD0]">
              01 / Explore talent
            </p>
            <h2 className="mt-5 text-3xl font-black tracking-[-1.5px] sm:text-5xl">
              THE DIRECTORY<span className="text-[#5C1FD0]">.</span>
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-gray-600">
              Search by name, university, skill or research interest.
              Find people working on things that matter to you.
            </p>
          </div>

          {/* Search and filter */}
          <div className="grid gap-4 md:grid-cols-[1fr_280px]">
            <div className="flex items-center gap-4 border-b-2 border-[#C9C1D3] bg-white px-5 py-4 transition focus-within:border-[#5C1FD0]">
              <span className="text-2xl text-[#5C1FD0]">⌕</span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search students, skills, colleges..."
                className="w-full bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
              />
              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="text-xs font-bold text-[#5C1FD0]"
                >
                  CLEAR
                </button>
              )}
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="border-b-2 border-[#C9C1D3] bg-white px-5 py-4 text-sm font-semibold text-gray-800 outline-none focus:border-[#5C1FD0]"
            >
              <option value="All">All Research Areas</option>
              {interests.map((interest) => (
                <option key={interest} value={interest}>
                  {interest}
                </option>
              ))}
            </select>
          </div>

          {/* Result count */}
          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-b border-[#D6D1DC] pb-5">
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-gray-500">
              {loading
                ? "Finding researchers..."
                : `${filteredStudents.length} researchers found`}
            </p>
            {(search || filter !== "All") && (
              <button
                onClick={() => {
                  setSearch("");
                  setFilter("All");
                }}
                className="text-xs font-extrabold text-[#5C1FD0] hover:text-[#2F1AA3]"
              >
                RESET FILTERS ↗
              </button>
            )}
          </div>

          {/* Loading */}
          {loading ? (
            <div className="grid gap-6 py-10 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse bg-white p-6"
                >
                  <div className="h-40 bg-[#E9E2F3]" />
                  <div className="mt-6 h-5 w-2/3 bg-gray-200" />
                  <div className="mt-3 h-4 w-1/2 bg-gray-100" />
                  <div className="mt-8 h-16 bg-gray-100" />
                </div>
              ))}
            </div>
          ) : filteredStudents.length === 0 ? (
            <div className="mt-10 border border-dashed border-[#BDB4C9] bg-white px-6 py-20 text-center">
              <span className="text-4xl">⌕</span>
              <h2 className="mt-5 text-2xl font-black">
                No researchers found.
              </h2>
              <p className="mt-3 text-sm text-gray-500">
                {students.length === 0
                  ? "Public student profiles will appear here when students publish them."
                  : "Try changing your search or research area."}
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setFilter("All");
                }}
                className="mt-7 bg-[#5C1FD0] px-6 py-3 text-xs font-bold text-white transition hover:bg-[#2F1AA3]"
              >
                RESET SEARCH ↗
              </button>
            </div>
          ) : (
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredStudents.map((student) => {
                const index = students.findIndex(
                  (item) => item.id === student.id
                );
                const theme = themes[index % themes.length];
                const initials = student.full_name
                  .split(" ")
                  .map((part) => part[0])
                  .slice(0, 2)
                  .join("")
                  .toUpperCase();

                return (
                  <Link
                    href={`/student/${student.id}`}
                    key={student.id}
                    className="group block overflow-hidden border border-black/5 bg-white transition duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#5C1FD0]/10"
                  >
                    {/* Visual header */}
                    <div
                      className={`relative flex h-44 items-center justify-center overflow-hidden ${theme.bg}`}
                    >
                      <span
                        className={`text-[120px] font-black leading-none transition duration-500 group-hover:scale-110 ${theme.color}`}
                      >
                        {theme.symbol}
                      </span>

                      <span className="absolute left-5 top-5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#252829]/60">
                        STUDENT / {String(index + 1).padStart(2, "0")}
                      </span>

                      {student.is_featured && (
                        <span className="absolute right-4 top-4 bg-[#5C1FD0] px-3 py-2 text-[9px] font-extrabold tracking-wide text-white">
                          ✦ FEATURED
                        </span>
                      )}

                      <div className="absolute bottom-4 right-5 text-[10px] font-black tracking-[0.15em] text-[#252829]/50">
                        BUILDEMICS
                      </div>
                    </div>

                    {/* Profile details */}
                    <div className="p-6">
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-black ${theme.bg} ${theme.color}`}
                        >
                          {initials || "S"}
                        </div>
                        <div className="min-w-0">
                          <h2 className="truncate text-lg font-black tracking-tight">
                            {student.full_name}
                          </h2>
                          <p className="mt-1 text-xs font-semibold text-[#5C1FD0]">
                            {student.headline || "Student Researcher"}
                          </p>
                        </div>
                      </div>

                      {student.college && (
                        <p className="mt-5 text-xs font-semibold text-gray-500">
                          🎓 {student.college}
                        </p>
                      )}

                      <p className="mt-4 line-clamp-3 min-h-[66px] text-sm leading-[1.6] text-gray-600">
                        {student.bio || "This researcher hasn't added an introduction yet."}
                      </p>

                      {/* Skills */}
                      <div className="mt-5 border-t border-dashed border-gray-200 pt-5">
                        <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-gray-400">
                          Skills & expertise
                        </p>

                        <div className="mt-3 flex flex-wrap gap-2">
                          {(student.skills || []).slice(0, 4).map((skill) => (
                            <span
                              key={skill}
                              className="bg-[#F4F2FF] px-3 py-1.5 text-[10px] font-bold text-[#5C1FD0]"
                            >
                              {skill}
                            </span>
                          ))}

                          {(student.skills || []).length > 4 && (
                            <span className="bg-[#F1F5F6] px-3 py-1.5 text-[10px] font-bold text-gray-500">
                              +{student.skills!.length - 4}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Research interests */}
                      <div className="mt-5">
                        <p className="text-[9px] font-extrabold uppercase tracking-[0.16em] text-gray-400">
                          Research interests
                        </p>
                        <p className="mt-2 line-clamp-2 text-xs leading-5 text-gray-600">
                          {(student.research_interests || []).join(" · ") ||
                            "Not specified"}
                        </p>
                      </div>

                      {/* Action */}
                      <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5 text-xs font-extrabold text-[#5C1FD0]">
                        <span>VIEW FULL PROFILE</span>
                        <span className="text-xl transition-transform group-hover:translate-x-2">
                          ↗
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-[#2F1AA3] px-6 py-20 text-white sm:px-10 lg:px-14">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-9 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#BA8CEE]">
              Your ideas belong here
            </p>
            <h2 className="mt-5 max-w-2xl text-4xl font-black leading-tight tracking-[-1.5px] sm:text-6xl">
              YOUR WORK.
              <br />
              YOUR STORY.
              <br />
              YOUR SPACE.
            </h2>
          </div>

          <div>
            <p className="mb-6 max-w-sm text-sm leading-7 text-purple-100">
              Have something worth sharing? Create your profile and let
              people discover what you're working on.
            </p>
            <Link
              href="/signup"
              className="inline-flex items-center gap-6 bg-white px-6 py-4 text-xs font-extrabold text-[#2F1AA3] transition hover:bg-[#BA8CEE]"
            >
              JOIN THE COMMUNITY ↗
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#252829] px-6 py-8 text-white sm:px-10 lg:px-14">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <Link href="/" className="text-2xl font-black tracking-[-1.5px]">
            buildemics<span className="text-[#BA8CEE]">.</span>
          </Link>

          <div className="flex gap-6 text-xs font-semibold text-gray-300">
            <Link href="/" className="hover:text-[#BA8CEE]">Home</Link>
            <Link href="/login" className="hover:text-[#BA8CEE]">Sign in</Link>
            <Link href="/signup" className="hover:text-[#BA8CEE]">Join us</Link>
          </div>

          <p className="text-xs text-gray-400">
            © 2026 Buildemics
          </p>
        </div>
      </footer>
    </main>
  );
}
