
"use client";

import { useState } from "react";
import Link from "next/link";

const students = [
  {
    name: "Aarav Sharma",
    initials: "AS",
    role: "AI & Machine Learning Researcher",
    university: "IIT Delhi",
    skills: ["Python", "Machine Learning", "Deep Learning"],
    project: "Predictive Healthcare using ML",
    badge: true,
    category: "Artificial Intelligence",
    number: "01",
    theme: "bg-[#E8DEFF]",
    accent: "text-[#6030C9]",
    symbol: "✳",
  },
  {
    name: "Meera Kapoor",
    initials: "MK",
    role: "Full Stack Developer",
    university: "BITS Pilani",
    skills: ["React", "Node.js", "MongoDB"],
    project: "Building Accessible Learning Platforms",
    badge: true,
    category: "Web Development",
    number: "02",
    theme: "bg-[#F9E5EB]",
    accent: "text-[#A13F68]",
    symbol: "◒",
  },
  {
    name: "Rohan Verma",
    initials: "RV",
    role: "Data Science Enthusiast",
    university: "GEHU",
    skills: ["Python", "Data Science", "SQL"],
    project: "Student Performance Analysis",
    badge: false,
    category: "Data Science",
    number: "03",
    theme: "bg-[#DCEDE6]",
    accent: "text-[#267452]",
    symbol: "⌁",
  },
];

const categories = [
  "All",
  "Artificial Intelligence",
  "Web Development",
  "Data Science",
];

export default function Home() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");

  const filteredStudents = students.filter((student) => {
    const text = search.toLowerCase();

    const matchesSearch =
      student.name.toLowerCase().includes(text) ||
      student.role.toLowerCase().includes(text) ||
      student.university.toLowerCase().includes(text) ||
      student.skills.some((skill) => skill.toLowerCase().includes(text)) ||
      student.project.toLowerCase().includes(text);

    const matchesCategory =
      activeCategory === "All" || student.category === activeCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <main className="min-h-screen overflow-hidden bg-[#F1F5F6] text-[#252829]">

      {/* NAVIGATION */}
      <nav className="sticky top-0 z-50 border-b border-black/10 bg-[#F1F5F6]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-5 sm:px-10 lg:px-14">
          <Link href="/" className="text-[25px] font-black tracking-[-1.5px]">
            buildemics<span className="text-[#5C1FD0]">.</span>
          </Link>

          <div className="hidden items-center gap-9 text-[13px] font-semibold md:flex">
            <Link href="/explore" className="transition hover:text-[#5C1FD0]">
              Directory
            </Link>
            <a href="#about" className="transition hover:text-[#5C1FD0]">
              About
            </a>
            <a href="#featured" className="transition hover:text-[#5C1FD0]">
              Featured work
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden px-4 py-3 text-[13px] font-bold transition hover:text-[#5C1FD0] sm:block"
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

      {/* HERO */}
      <section className="relative overflow-hidden bg-[#F1F5F6]">
        <div className="mx-auto grid max-w-[1440px] items-center gap-12 px-6 py-20 sm:px-10 sm:py-28 lg:grid-cols-[1.2fr_0.8fr] lg:px-14 lg:py-32">

          <div className="relative z-10">
            <div className="mb-9 flex items-center gap-3">
              <span className="h-[2px] w-9 bg-[#5C1FD0]" />
              <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#5C1FD0]">
                The student research community
              </p>
            </div>

            <h1 className="max-w-[850px] text-[54px] font-black leading-[0.99] tracking-[-3px] sm:text-7xl lg:text-[94px] lg:tracking-[-6px]">
              BIG IDEAS.
              <br />
              <span className="text-[#5C1FD0]">YOUNG MINDS.</span>
              <br />
              REAL IMPACT.
            </h1>

            <div className="mt-10 flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-md text-[15px] leading-7 text-[#62666B] sm:text-base">
                A space for the next generation of thinkers, builders and
                researchers. Discover student talent, explore ambitious
                projects and see what curiosity can create.
              </p>

              <Link
                href="/explore"
                className="inline-flex w-fit shrink-0 items-center gap-5 bg-[#5C1FD0] px-6 py-5 text-[13px] font-bold text-white transition hover:bg-[#2F1AA3]"
              >
                EXPLORE THE DIRECTORY
                <span className="text-xl">↗</span>
              </Link>
            </div>
          </div>

          {/* HERO VISUAL */}
          <div className="relative mx-auto flex min-h-[390px] w-full max-w-[500px] items-center justify-center lg:min-h-[500px]">

            <div className="absolute right-3 top-4 h-[88%] w-[88%] bg-[#5C1FD0] sm:right-5" />

            <div className="absolute right-0 top-0 h-[88%] w-[88%] border border-[#252829]/20" />

            <div className="absolute left-0 top-12 z-20 bg-[#F1F5F6] px-4 py-3 shadow-lg sm:left-1">
              <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#5C1FD0]">
                Think beyond
              </p>
              <p className="mt-1 text-sm font-black">The expected.</p>
            </div>

            <div className="relative z-10 flex h-64 w-64 flex-col items-center justify-center bg-[#2F1AA3] text-white shadow-2xl sm:h-80 sm:w-80">
              <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-white/30 sm:h-44 sm:w-44">
                <div className="absolute h-24 w-24 rounded-full border border-white/50 sm:h-32 sm:w-32" />
                <div className="absolute h-14 w-14 rounded-full bg-[#BA8CEE] sm:h-20 sm:w-20" />
                <span className="relative z-10 text-4xl sm:text-5xl">✳</span>
              </div>
              <p className="mt-5 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-[#E1D3FF]">
                Curiosity creates
              </p>
              <p className="mt-1 text-center text-2xl font-black tracking-tight sm:text-3xl">
                What's next.
              </p>
            </div>

            <div className="absolute bottom-7 left-0 z-20 bg-[#BA8CEE] px-5 py-4 text-[#252829] shadow-lg sm:bottom-9 sm:left-2">
              <p className="text-[9px] font-extrabold uppercase tracking-[0.15em]">
                A community of
              </p>
              <p className="mt-1 text-xl font-black">Doers & dreamers.</p>
            </div>

            <span className="absolute right-0 top-0 z-20 text-4xl font-black text-[#BA8CEE]">✳</span>
            <span className="absolute bottom-2 right-2 z-20 text-4xl text-white">✳</span>
          </div>
        </div>
      </section>

      {/* EDITORIAL STRIP */}
      <div className="overflow-hidden bg-[#252829] py-5 text-white">
        <div className="flex min-w-max items-center gap-8 px-6 text-[12px] font-bold uppercase tracking-[0.2em] sm:gap-12 sm:text-sm">
          <span>Research</span>
          <span className="text-[#BA8CEE]">✳</span>
          <span>Build</span>
          <span className="text-[#BA8CEE]">✳</span>
          <span>Experiment</span>
          <span className="text-[#BA8CEE]">✳</span>
          <span>Discover</span>
          <span className="text-[#BA8CEE]">✳</span>
          <span>Collaborate</span>
          <span className="text-[#BA8CEE]">✳</span>
          <span>Make an impact</span>
          <span className="text-[#BA8CEE]">✳</span>
          <span>Research</span>
          <span className="text-[#BA8CEE]">✳</span>
          <span>Build</span>
          <span className="text-[#BA8CEE]">✳</span>
          <span>Discover</span>
        </div>
      </div>

      {/* INTRODUCTION */}
      <section id="about" className="bg-white px-6 py-24 sm:px-10 lg:px-14 lg:py-32">
        <div className="mx-auto grid max-w-[1440px] gap-12 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#5C1FD0]">
              01 / The idea
            </p>
            <div className="mt-8 h-[2px] w-16 bg-[#5C1FD0]" />
          </div>

          <div>
            <h2 className="max-w-4xl text-4xl font-black leading-[1.1] tracking-[-1.8px] sm:text-5xl lg:text-6xl">
              Talent is everywhere.
              <span className="text-[#5C1FD0]"> Opportunity should be too.</span>
            </h2>
            <div className="mt-9 grid gap-8 sm:grid-cols-2">
              <p className="text-sm leading-7 text-gray-600">
                Buildemics brings student researchers and innovators into one
                discoverable community. A place where ideas, skills and
                projects can find an audience.
              </p>
              <p className="text-sm leading-7 text-gray-600">
                Whether you're exploring your first research question or
                building something ambitious, your work deserves to be seen.
              </p>
            </div>
            <Link
              href="/signup"
              className="mt-9 inline-flex items-center gap-4 border-b-2 border-[#5C1FD0] pb-2 text-sm font-extrabold text-[#5C1FD0] transition hover:gap-6"
            >
              MAKE YOURSELF DISCOVERABLE <span>↗</span>
            </Link>
          </div>
        </div>
      </section>

      {/* FEATURED WORK */}
      <section id="featured" className="bg-[#E9E5F0] px-6 py-24 sm:px-10 lg:px-14 lg:py-32">
        <div className="mx-auto max-w-[1440px]">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#5C1FD0]">
                02 / The people
              </p>
              <h2 className="mt-5 text-4xl font-black tracking-[-2px] sm:text-6xl">
                IDEAS IN ACTION<span className="text-[#5C1FD0]">.</span>
              </h2>
              <p className="mt-4 max-w-lg text-sm leading-7 text-gray-600">
                Meet some of the minds and projects that represent the spirit
                of student innovation.
              </p>
            </div>

            <Link
              href="/explore"
              className="inline-flex w-fit items-center gap-4 border-b-2 border-[#5C1FD0] pb-2 text-sm font-extrabold text-[#5C1FD0]"
            >
              VIEW THE DIRECTORY ↗
            </Link>
          </div>

          {/* Search */}
          <div className="mt-12 flex items-center gap-4 border-b border-[#BDB4C9] py-4 focus-within:border-[#5C1FD0]">
            <span className="text-2xl text-[#5C1FD0]">⌕</span>
            <input
              type="text"
              placeholder="Search students, skills, universities or projects..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-sm outline-none placeholder:text-gray-500"
            />
          </div>

          {/* Filters */}
          <div className="mt-6 flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`border px-4 py-2.5 text-xs font-bold transition ${
                  activeCategory === category
                    ? "border-[#5C1FD0] bg-[#5C1FD0] text-white"
                    : "border-[#CFC5D9] bg-transparent text-[#45404B] hover:border-[#5C1FD0] hover:text-[#5C1FD0]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Student project cards */}
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredStudents.map((student) => (
              <article
                key={student.name}
                className="group overflow-hidden bg-white transition duration-300 hover:-translate-y-2 hover:shadow-2xl hover:shadow-[#5C1FD0]/10"
              >
                <div className={`relative flex h-56 items-center justify-center overflow-hidden ${student.theme}`}>
                  <span className={`absolute left-6 top-5 text-[11px] font-extrabold uppercase tracking-[0.2em] ${student.accent}`}>
                    PROJECT / {student.number}
                  </span>
                  <span className={`text-[130px] font-black leading-none transition duration-500 group-hover:scale-110 ${student.accent}`}>
                    {student.symbol}
                  </span>
                  <span className="absolute bottom-5 right-6 text-xs font-bold text-[#252829]/60">
                    BUILDEMICS
                  </span>
                </div>

                <div className="p-6 sm:p-7">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#5C1FD0]">
                      {student.category}
                    </p>
                    {student.badge && (
                      <span className="bg-[#F4F2FF] px-2.5 py-1.5 text-[9px] font-extrabold text-[#5C1FD0]">
                        ✦ FEATURED
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-xl font-black tracking-tight">
                    {student.project}
                  </h3>

                  <div className="mt-5 flex items-center gap-3 border-t border-gray-100 pt-5">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-full ${student.theme} text-sm font-black ${student.accent}`}>
                      {student.initials}
                    </div>
                    <div>
                      <p className="text-sm font-extrabold">{student.name}</p>
                      <p className="mt-1 text-xs text-gray-500">{student.university}</p>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-6 text-gray-600">
                    {student.role}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {student.skills.map((skill) => (
                      <span
                        key={skill}
                        className="bg-[#F1F5F6] px-3 py-1.5 text-[10px] font-semibold text-gray-600"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>

                  <Link
                    href="/explore"
                    className="mt-7 flex items-center justify-between border-t border-gray-100 pt-5 text-xs font-extrabold text-[#5C1FD0] transition group-hover:gap-3"
                  >
                    DISCOVER STUDENT <span className="text-lg">↗</span>
                  </Link>
                </div>
              </article>
            ))}
          </div>

          {filteredStudents.length === 0 && (
            <div className="mt-10 border border-dashed border-[#BDB4C9] bg-white px-6 py-16 text-center">
              <p className="text-2xl font-black">Nothing found.</p>
              <p className="mt-3 text-sm text-gray-500">
                Try another name, skill or research area.
              </p>
              <button
                onClick={() => {
                  setSearch("");
                  setActiveCategory("All");
                }}
                className="mt-5 text-sm font-extrabold text-[#5C1FD0]"
              >
                CLEAR FILTERS ↗
              </button>
            </div>
          )}

          <p className="mt-7 text-xs text-gray-500">
            Sample profiles for design preview. Explore the live directory to see published student profiles.
          </p>

          <div className="mt-14 border-t border-[#CFC5D9] pt-8">
            <Link
              href="/explore"
              className="inline-flex items-center gap-5 bg-[#252829] px-7 py-5 text-xs font-bold text-white transition hover:bg-[#5C1FD0]"
            >
              EXPLORE ALL STUDENTS <span className="text-xl">↗</span>
            </Link>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="relative overflow-hidden bg-[#252829] px-6 py-24 text-white sm:px-10 lg:px-14 lg:py-32">
        <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-[#5C1FD0] opacity-30 blur-3xl" />

        <div className="relative mx-auto max-w-[1440px]">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#BA8CEE]">
            03 / Your next chapter
          </p>

          <h2 className="mt-8 max-w-5xl text-5xl font-black leading-[1.02] tracking-[-3px] sm:text-7xl lg:text-[100px] lg:tracking-[-6px]">
            HAVE AN IDEA?
            <br />
            <span className="text-[#BA8CEE]">MAKE IT SEEN.</span>
          </h2>

          <div className="mt-12 flex flex-col justify-between gap-8 border-t border-white/20 pt-8 sm:flex-row sm:items-end">
            <p className="max-w-md text-sm leading-7 text-gray-300">
              Your projects, your ideas, your journey. Create your profile
              and become part of a community built around curiosity.
            </p>

            <Link
              href="/signup"
              className="inline-flex w-fit items-center gap-7 bg-[#5C1FD0] px-7 py-5 text-xs font-extrabold text-white transition hover:bg-[#743CEB]"
            >
              CREATE YOUR PROFILE <span className="text-xl">↗</span>
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#252829] px-6 pb-9 text-white sm:px-10 lg:px-14">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-6 border-t border-white/20 pt-8 sm:flex-row sm:items-center">
          <Link href="/" className="text-2xl font-black tracking-[-1.5px]">
            buildemics<span className="text-[#BA8CEE]">.</span>
          </Link>

          <div className="flex flex-wrap gap-6 text-xs font-semibold text-gray-300">
            <Link href="/explore" className="hover:text-[#BA8CEE]">Directory</Link>
            <Link href="/login" className="hover:text-[#BA8CEE]">Sign in</Link>
            <Link href="/signup" className="hover:text-[#BA8CEE]">Join us</Link>
          </div>

          <p className="text-xs text-gray-400">
            © 2026 Buildemics. Made for curious minds.
          </p>
        </div>
      </footer>
    </main>
  );
}
