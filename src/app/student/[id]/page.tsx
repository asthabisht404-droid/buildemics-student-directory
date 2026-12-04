
import { createClient } from "@supabase/supabase-js";
import Link from "next/link";
import type { Metadata } from "next";

export const instant = false;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Student = {
  id: string;
  full_name: string;
  college: string | null;
  headline: string | null;
  bio: string | null;
  skills: string[] | null;
  research_interests: string[] | null;
  is_featured: boolean | null;
  project_title: string | null;
  project_description: string | null;
  project_url: string | null;
  project_file_path: string | null;
};

type PageProps = {
  params: Promise<{ id: string }>;
};

async function getStudent(id: string): Promise<Student | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select(
      "id, full_name, college, headline, bio, skills, research_interests, is_featured, project_title, project_description, project_url, project_file_path"
    )
    .eq("id", id)
    .eq("is_public", true)
    .maybeSingle();

  if (error || !data) return null;

  return data as Student;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const student = await getStudent(id);

  if (!student) {
    return {
      title: "Student Not Found | Buildemics",
      description: "This student profile could not be found.",
    };
  }

  return {
    title: `${student.full_name} | Buildemics Researcher`,
    description:
      student.bio?.slice(0, 155) ||
      `${student.full_name} is a student researcher on Buildemics.`,
    keywords: [
      student.full_name,
      student.college || "",
      ...(student.skills || []),
      ...(student.research_interests || []),
    ],
    openGraph: {
      title: `${student.full_name} | Buildemics`,
      description:
        student.bio || "Discover this student researcher on Buildemics.",
      type: "profile",
    },
  };
}

export default async function StudentPage({ params }: PageProps) {
  const { id } = await params;
  const student = await getStudent(id);

  if (!student) {
    return (
      <main className="min-h-screen bg-[#F1F5F6] px-6 py-24 text-center">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-[#5C1FD0]">
          BUILDEMICS / DIRECTORY
        </p>
        <h1 className="mt-6 text-4xl font-black tracking-tight text-[#252829]">
          Profile not found.
        </h1>
        <p className="mt-4 text-gray-500">
          This profile may be unavailable or no longer public.
        </p>
        <Link
          href="/explore"
          className="mt-8 inline-flex rounded-full bg-[#5C1FD0] px-7 py-3 font-semibold text-white transition hover:bg-[#2F1AA3]"
        >
          ← Back to Directory
        </Link>
      </main>
    );
  }

  let projectFileUrl: string | null = null;

  if (student.project_file_path) {
    const { data } = await supabase.storage
      .from("projects")
      .createSignedUrl(student.project_file_path, 3600);

    projectFileUrl = data?.signedUrl || null;
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: student.full_name,
    description: student.bio || student.headline || "Student Researcher",
    affiliation: student.college
      ? {
          "@type": "EducationalOrganization",
          name: student.college,
        }
      : undefined,
    jobTitle: student.headline || "Student Researcher",
    knowsAbout: [
      ...(student.skills || []),
      ...(student.research_interests || []),
    ],
    url: process.env.NEXT_PUBLIC_SITE_URL
      ? `${process.env.NEXT_PUBLIC_SITE_URL}/student/${student.id}`
      : undefined,
  };

  const initials = student.full_name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <main className="min-h-screen bg-[#F1F5F6] text-[#252829]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      {/* Navigation */}
      <nav className="border-b border-white/10 bg-[#17151D] px-6 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between py-5">
          <Link href="/" className="text-2xl font-black tracking-tight">
            buildemics<span className="text-[#BA8CEE]">.</span>
          </Link>

          <div className="flex items-center gap-6 text-sm font-medium text-white/75">
            <Link href="/" className="transition hover:text-white">
              Home
            </Link>
            <Link href="/explore" className="transition hover:text-white">
              Explore
            </Link>
            <Link href="/login" className="transition hover:text-white">
              Sign in
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#17151D] px-6 pb-16 pt-14 text-white md:pb-24 md:pt-20">
        <div className="pointer-events-none absolute -right-20 -top-32 h-96 w-96 rounded-full bg-[#5C1FD0]/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 left-1/3 h-80 w-80 rounded-full bg-[#BA8CEE]/15 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-white"
          >
            ← Back to researchers
          </Link>

          <div className="mt-14 grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#BA8CEE]">
                BUILDEMICS / RESEARCHER PROFILE
              </p>

              {student.is_featured && (
                <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#BA8CEE]/40 bg-[#5C1FD0]/20 px-4 py-2 text-xs font-bold tracking-[0.12em] text-[#D9C2FF]">
                  ✦ FEATURED BUILDEMICS RESEARCHER
                </div>
              )}

              <h1 className="mt-6 max-w-4xl break-words text-5xl font-black leading-[0.98] tracking-[-0.055em] md:text-7xl">
                {student.full_name}
                <span className="text-[#BA8CEE]">.</span>
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-8 text-white/65 md:text-xl">
                {student.headline || "Student Researcher"}
              </p>

              {student.college && (
                <p className="mt-4 flex items-center gap-2 text-sm font-medium text-white/50">
                  <span className="text-[#BA8CEE]">✳</span>
                  {student.college}
                </p>
              )}
            </div>

            <div className="flex h-36 w-36 items-center justify-center rounded-[2rem] border border-white/15 bg-gradient-to-br from-[#5C1FD0] to-[#BA8CEE] text-5xl font-black text-white shadow-2xl md:h-48 md:w-48 md:text-6xl">
              {initials || "B"}
            </div>
          </div>
        </div>
      </section>

      {/* Profile content */}
      <section className="px-6 py-16 md:py-20">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_320px]">

          {/* Main column */}
          <div className="space-y-14">

            {/* About */}
            <section>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#5C1FD0]">
                01 / INTRODUCTION
              </p>

              <h2 className="mt-4 text-3xl font-black tracking-tight md:text-4xl">
                A little about me<span className="text-[#5C1FD0]">.</span>
              </h2>

              <p className="mt-6 max-w-3xl whitespace-pre-line text-base leading-8 text-[#555B60]">
                {student.bio || "This researcher hasn't added an introduction yet."}
              </p>
            </section>

            <div className="h-px bg-[#DDE1E4]" />

            {/* Skills */}
            <section>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#5C1FD0]">
                02 / CAPABILITIES
              </p>

              <h2 className="mt-4 text-3xl font-black tracking-tight md:text-4xl">
                Skills<span className="text-[#5C1FD0]">.</span>
              </h2>

              {student.skills && student.skills.length > 0 ? (
                <div className="mt-7 flex flex-wrap gap-3">
                  {student.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-[#DCD2F5] bg-[#F4F2FF] px-5 py-3 text-sm font-semibold text-[#2F1AA3]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-gray-500">No skills added yet.</p>
              )}
            </section>

            <div className="h-px bg-[#DDE1E4]" />

            {/* Research interests */}
            <section>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#5C1FD0]">
                03 / AREAS OF CURIOSITY
              </p>

              <h2 className="mt-4 text-3xl font-black tracking-tight md:text-4xl">
                Research interests<span className="text-[#5C1FD0]">.</span>
              </h2>

              {student.research_interests &&
              student.research_interests.length > 0 ? (
                <div className="mt-7 flex flex-wrap gap-3">
                  {student.research_interests.map((interest) => (
                    <span
                      key={interest}
                      className="rounded-full border border-[#DCD2F5] bg-white px-5 py-3 text-sm font-semibold text-[#2F1AA3]"
                    >
                      {interest}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="mt-5 text-gray-500">
                  No research interests added yet.
                </p>
              )}
            </section>

            {/* Project */}
            {(student.project_title ||
              student.project_description ||
              student.project_url ||
              student.project_file_path) && (
              <>
                <div className="h-px bg-[#DDE1E4]" />

                <section>
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#5C1FD0]">
                    04 / WORK & EXPLORATION
                  </p>

                  <h2 className="mt-4 text-3xl font-black tracking-tight md:text-4xl">
                    Selected project<span className="text-[#5C1FD0]">.</span>
                  </h2>

                  <div className="mt-8 overflow-hidden rounded-[2rem] bg-[#211B2D] text-white">
                    <div className="flex min-h-48 items-center justify-center bg-gradient-to-br from-[#5C1FD0] via-[#45218F] to-[#211B2D] p-8">
                      <span className="text-7xl font-black tracking-tighter text-white/90">
                        PROJECT<span className="text-[#BA8CEE]">.</span>
                      </span>
                    </div>

                    <div className="p-7 md:p-9">
                      <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#BA8CEE]">
                        RESEARCH / PROJECT
                      </p>

                      <h3 className="mt-4 text-2xl font-black md:text-3xl">
                        {student.project_title || "Research Project"}
                      </h3>

                      {student.project_description && (
                        <p className="mt-4 whitespace-pre-line leading-8 text-white/65">
                          {student.project_description}
                        </p>
                      )}

                      <div className="mt-7 flex flex-wrap gap-3">
                        {student.project_url && (
                          <a
                            href={student.project_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex rounded-full bg-[#BA8CEE] px-6 py-3 text-sm font-bold text-[#211B2D] transition hover:bg-white"
                          >
                            Explore project ↗
                          </a>
                        )}

                        {student.project_file_path &&
                          (projectFileUrl ? (
                            <a
                              href={projectFileUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex rounded-full border border-white/30 px-6 py-3 text-sm font-bold text-white transition hover:bg-white hover:text-[#211B2D]"
                            >
                              View / Download file ↓
                            </a>
                          ) : (
                            <p className="self-center text-sm text-white/50">
                              Project file is currently unavailable.
                            </p>
                          ))}
                      </div>
                    </div>
                  </div>
                </section>
              </>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <div className="rounded-[2rem] border border-[#E1E3E6] bg-white p-7">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#5C1FD0]">
                RESEARCHER CARD
              </p>

              <div className="mt-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F4F2FF] text-xl font-black text-[#5C1FD0]">
                {initials || "B"}
              </div>

              <h3 className="mt-5 text-xl font-black">
                {student.full_name}
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                {student.headline || "Student Researcher"}
              </p>

              {student.college && (
                <div className="mt-6 border-t border-gray-100 pt-5">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    INSTITUTION
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#252829]">
                    {student.college}
                  </p>
                </div>
              )}

              <div className="mt-6 border-t border-gray-100 pt-5">
                <p className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  PROFILE TYPE
                </p>
                <p className="mt-2 text-sm font-semibold text-[#252829]">
                  {student.is_featured
                    ? "✦ Featured Researcher"
                    : "Community Researcher"}
                </p>
              </div>
            </div>

            <div className="rounded-[2rem] bg-[#E9E2FA] p-7">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#5C1FD0]">
                THE BUILDEMICS COMMUNITY
              </p>

              <h3 className="mt-4 text-2xl font-black leading-tight text-[#252829]">
                Ideas grow when they connect.
              </h3>

              <p className="mt-3 text-sm leading-7 text-[#55516A]">
                Discover students, explore research interests and find your
                next collaboration.
              </p>

              <Link
                href="/explore"
                className="mt-6 inline-flex rounded-full bg-[#5C1FD0] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#2F1AA3]"
              >
                Explore researchers →
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* Closing section */}
      <section className="bg-[#17151D] px-6 py-16 text-white md:py-20">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-8 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#BA8CEE]">
              KEEP DISCOVERING
            </p>
            <h2 className="mt-5 max-w-2xl text-4xl font-black leading-tight tracking-tight md:text-5xl">
              There are more minds to meet<span className="text-[#BA8CEE]">.</span>
            </h2>
          </div>

          <Link
            href="/explore"
            className="inline-flex w-fit rounded-full bg-[#BA8CEE] px-7 py-4 font-bold text-[#211B2D] transition hover:bg-white"
          >
            Explore the directory →
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#17151D] px-6 pb-8 text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 border-t border-white/10 pt-7 text-sm text-white/45 md:flex-row">
          <Link href="/" className="text-lg font-black tracking-tight text-white">
            buildemics<span className="text-[#BA8CEE]">.</span>
          </Link>
          <p>Connecting curious minds. Building what comes next.</p>
          <p>© {new Date().getFullYear()} Buildemics</p>
        </div>
      </footer>
    </main>
  );
}
