
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { supabase } from "../lib/supabase";

type ProfileAnalysis = {
  full_name?: string;
  headline?: string;
  bio?: string;
  skills?: string[];
  research_interests?: string[];
};

type ProjectAnalysis = {
  project_title?: string;
  project_description?: string;
  technologies?: string[];
};

export default function ProfilePage() {
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [college, setCollege] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState("");
  const [interests, setInterests] = useState("");
  const [isPublic, setIsPublic] = useState(false);
  const [resumePath, setResumePath] = useState("");

  const [projectTitle, setProjectTitle] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectTechnologies, setProjectTechnologies] = useState("");
  const [projectUrl, setProjectUrl] = useState("");
  const [projectFilePath, setProjectFilePath] = useState("");

  const [resumeAnalysis, setResumeAnalysis] = useState<ProfileAnalysis | null>(null);
  const [projectAnalysis, setProjectAnalysis] = useState<ProjectAnalysis | null>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedProjectFile, setSelectedProjectFile] = useState<File | null>(null);

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingProject, setUploadingProject] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        window.location.href = "/login";
        return;
      }

      setUserId(user.id);
      setEmail(user.email || "");
      setFullName(user.user_metadata?.full_name || "");

      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        setMessage(error.message);
      } else if (data) {
        setFullName(data.full_name || user.user_metadata?.full_name || "");
        setCollege(data.college || "");
        setHeadline(data.headline || "");
        setBio(data.bio || "");
        setSkills((data.skills || []).join(", "));
        setInterests((data.research_interests || []).join(", "));
        setIsPublic(data.is_public || false);
        setResumePath(data.resume_path || "");

        setProjectTitle(data.project_title || "");
        setProjectDescription(data.project_description || "");
        setProjectTechnologies((data.project_technologies || []).join(", "));
        setProjectUrl(data.project_url || "");
        setProjectFilePath(data.project_file_path || "");
      }

      setLoading(false);
    }

    loadProfile();
  }, []);

  async function handleSave(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setSaving(true);
    setMessage("");

    const { error } = await supabase.from("profiles").upsert(
      {
        id: userId,
        email,
        full_name: fullName,
        college,
        headline,
        bio,
        skills: skills.split(",").map((s) => s.trim()).filter(Boolean),
        research_interests: interests.split(",").map((s) => s.trim()).filter(Boolean),
        is_public: isPublic,
        resume_path: resumePath || null,
        project_title: projectTitle,
        project_description: projectDescription,
        project_technologies: projectTechnologies.split(",").map((s) => s.trim()).filter(Boolean),
        project_url: projectUrl,
        project_file_path: projectFilePath || null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );

    setSaving(false);
    setMessage(error ? error.message : "Profile saved successfully!");
  }


async function handleUpload() {
  const file = selectedFile;

  if (!file) {
    setMessage("Please select a PDF resume first.");
    return;
  }

  if (file.type !== "application/pdf" || file.size > 5 * 1024 * 1024) {
    setMessage("Please select a PDF smaller than 5 MB.");
    return;
  }

  setUploading(true);
  setMessage("Uploading and analyzing your resume...");
  setResumeAnalysis(null);

  const path = `${userId}/${Date.now()}-${file.name}`;

  const { error: uploadError } = await supabase.storage
    .from("resumes")
    .upload(path, file, { contentType: "application/pdf" });

  if (uploadError) {
    setMessage(uploadError.message);
    setUploading(false);
    return;
  }

  const formData = new FormData();
  formData.append("file", file);

  let profileData: ProfileAnalysis | null = null;
  let analysisError = "";

  try {
    const response = await fetch("/api/analyze-resume", {
      method: "POST",
      body: formData,
    });

    const responseText = await response.text();

    let result: any;

    try {
      result = JSON.parse(responseText);
    } catch {
      throw new Error("Resume API returned an invalid response.");
    }

    if (!response.ok) {
      const errorMessage =
        typeof result.error === "string"
          ? result.error
          : result.error?.message || "Resume analysis failed.";

      throw new Error(errorMessage);
    }

    const profile =
      result.profile ||
      result.profileData ||
      result.data?.profile ||
      result.data ||
      result;

    if (!profile || typeof profile !== "object") {
      throw new Error("AI did not return profile details.");
    }

    const hasProfileDetails =
      profile.full_name ||
      profile.fullName ||
      profile.headline ||
      profile.bio ||
      profile.skills?.length ||
      profile.research_interests?.length ||
      profile.researchInterests?.length;

    if (!hasProfileDetails) {
      throw new Error("AI returned an empty profile. Please try again.");
    }

    profileData = {
      full_name: profile.full_name || profile.fullName || "",
      headline: profile.headline || "",
      bio: profile.bio || "",
      skills: Array.isArray(profile.skills) ? profile.skills : [],
      research_interests:
        profile.research_interests ||
        profile.researchInterests ||
        [],
    };
  } catch (error) {
    console.error("Resume analysis error:", error);

    analysisError =
      error instanceof Error
        ? error.message
        : "Resume analysis failed.";
  }

  const updates: Record<string, unknown> = {
    resume_path: path,
    updated_at: new Date().toISOString(),
  };

  if (profileData) {
    if (profileData.full_name) updates.full_name = profileData.full_name;
    if (profileData.headline) updates.headline = profileData.headline;
    if (profileData.bio) updates.bio = profileData.bio;
    if (Array.isArray(profileData.skills)) {
      updates.skills = profileData.skills;
    }
    if (Array.isArray(profileData.research_interests)) {
      updates.research_interests = profileData.research_interests;
    }
  }

  const { error: updateError } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", userId);

  setUploading(false);

  if (updateError) {
    setMessage(
      "Resume uploaded, but profile update failed: " + updateError.message
    );
    return;
  }

  setResumePath(path);
  setSelectedFile(null);

  if (profileData) {
    setResumeAnalysis(profileData);
    setFullName(profileData.full_name || fullName);
    setHeadline(profileData.headline || "");
    setBio(profileData.bio || "");
    setSkills((profileData.skills || []).join(", "));
    setInterests((profileData.research_interests || []).join(", "));
    setMessage("Resume analyzed successfully! Review the AI suggestions below.");
  } else {
    setMessage(
      `Resume uploaded successfully, but AI analysis failed: ${analysisError}`
    );
  }
}

  async function handleProjectUpload() {
    const file = selectedProjectFile;

    if (!file) {
      setMessage("Please select a project file first.");
      return;
    }

    const allowedTypes = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "application/zip",
      "application/x-zip-compressed",
      "text/plain",
    ];

    if (!allowedTypes.includes(file.type) || file.size > 10 * 1024 * 1024) {
      setMessage("Choose a PDF, PNG, JPG, ZIP or TXT file smaller than 10 MB.");
      return;
    }

    setUploadingProject(true);
    setMessage("Uploading your project file...");
    setProjectAnalysis(null);

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${userId}/${Date.now()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from("projects")
      .upload(path, file, { contentType: file.type });

    if (uploadError) {
      setMessage(uploadError.message);
      setUploadingProject(false);
      return;
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({
        project_file_path: path,
        updated_at: new Date().toISOString(),
      })
      .eq("id", userId);

    if (updateError) {
      setMessage("File uploaded, but profile update failed: " + updateError.message);
      setUploadingProject(false);
      return;
    }

    setProjectFilePath(path);
    setSelectedProjectFile(null);

    const supportedForAI = [
      "application/pdf",
      "image/png",
      "image/jpeg",
      "text/plain",
    ];

    if (!supportedForAI.includes(file.type)) {
      setUploadingProject(false);
      setMessage("Project uploaded. ZIP files are stored but cannot currently be analyzed by AI.");
      return;
    }

    setMessage("Gemini is analyzing your project...");

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/analyze-project", {
        method: "POST",
        body: formData,
      });

      const responseText = await response.text();

      let result: {
        error?: string;
        project?: ProjectAnalysis;
      };

      try {
        result = JSON.parse(responseText);
      } catch {
        console.error("Unexpected project API response:", responseText);
        throw new Error("Project API returned an invalid response.");
      }

      if (!response.ok) {
        throw new Error(result.error || `Project analysis failed (${response.status}).`);
      }

      const project = result.project;

      if (!project) {
        throw new Error("The AI response did not contain project details.");
      }

      setProjectAnalysis(project);

      setProjectTitle(project.project_title || "");
      setProjectDescription(project.project_description || "");
      setProjectTechnologies((project.technologies || []).join(", "));

      setMessage("Project analyzed successfully! Review the generated details below, then save your profile.");
    } catch (error) {
      console.error("Project analysis error:", error);

      setMessage(
        error instanceof Error
          ? `Project uploaded, but AI analysis failed: ${error.message}`
          : "Project uploaded successfully, but AI analysis failed."
      );
    }

    setUploadingProject(false);
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F1F5F6]">
        <p className="font-semibold text-[#5C1FD0]">Loading your profile...</p>
      </main>
    );
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-gray-200 bg-white p-3 text-gray-900 outline-none transition focus:border-[#5C1FD0] focus:ring-2 focus:ring-[#5C1FD0]/10";

  const labelClass = "text-sm font-semibold text-gray-800";

  return (
    <main className="min-h-screen bg-[#F1F5F6] px-4 py-10 md:py-16">
      <div className="mx-auto max-w-3xl overflow-hidden rounded-[2rem] bg-white shadow-xl shadow-gray-200/60">
        <header className="bg-[#17151D] px-7 py-10 text-white md:px-12 md:py-12">
          <Link href="/" className="text-2xl font-black tracking-tight">
            buildemics<span className="text-[#BA8CEE]">.</span>
          </Link>

          <p className="mt-10 text-xs font-bold uppercase tracking-[0.25em] text-[#BA8CEE]">
            YOUR RESEARCH JOURNEY
          </p>

          <h1 className="mt-4 text-4xl font-black tracking-tight md:text-5xl">
            Your research profile<span className="text-[#BA8CEE]">.</span>
          </h1>

          <p className="mt-4 max-w-xl leading-7 text-white/60">
            Tell the Buildemics community about yourself, your skills and the ideas you are working on.
          </p>
        </header>

        <form onSubmit={handleSave} className="space-y-10 p-7 md:p-12">
          <section className="space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#5C1FD0]">01 / ABOUT YOU</p>
              <h2 className="mt-2 text-2xl font-black text-[#252829]">Personal details</h2>
            </div>

            <div>
              <label className={labelClass}>Full Name</label>
              <input required value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Email</label>
              <input value={email} disabled className={`${inputClass} bg-gray-100 text-gray-500`} />
            </div>

            <div>
              <label className={labelClass}>College / School</label>
              <input value={college} onChange={(e) => setCollege(e.target.value)} placeholder="Your institution" className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Professional Headline</label>
              <input value={headline} onChange={(e) => setHeadline(e.target.value)} placeholder="e.g. AI and Machine Learning Researcher" className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>About You</label>
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={5} placeholder="Write a short introduction..." className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Skills</label>
              <input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="Python, React, Machine Learning" className={inputClass} />
              <p className="mt-2 text-xs text-gray-400">Separate each skill with a comma.</p>
            </div>

            <div>
              <label className={labelClass}>Research Interests</label>
              <input value={interests} onChange={(e) => setInterests(e.target.value)} placeholder="AI, Healthcare, Data Science" className={inputClass} />
              <p className="mt-2 text-xs text-gray-400">Separate each interest with a comma.</p>
            </div>
          </section>

          <div className="h-px bg-gray-100" />

          <section className="space-y-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#5C1FD0]">02 / AI PROFILE BUILDER</p>
              <h2 className="mt-2 text-2xl font-black text-[#252829]">Upload your resume</h2>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                Gemini AI can extract your profile details and suggest skills and research interests.
              </p>
            </div>

            <div className="rounded-2xl border border-gray-200 bg-[#FAF9FF] p-5">
              <label className={labelClass}>Resume (PDF, maximum 5 MB)</label>
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                className="mt-3 block w-full text-sm text-gray-700"
              />

              {resumePath && (
                <p className="mt-3 text-sm font-medium text-green-700">
                  ✓ Resume uploaded successfully.
                </p>
              )}

              <button
                type="button"
                onClick={handleUpload}
                disabled={uploading || !selectedFile}
                className="mt-5 rounded-full bg-[#2F1AA3] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#5C1FD0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploading ? "Analyzing resume..." : "Upload & Analyse Resume"}
              </button>
            </div>

            {resumeAnalysis && (
              <div className="space-y-3 rounded-2xl border border-green-200 bg-green-50 p-5">
                <h3 className="font-bold text-green-900">
                  <span className="mr-2">✓</span> Resume AI analysis results
                </h3>
                <p className="text-xs text-green-800">
                  These suggestions have also been filled into the editable personal details above.
                </p>

                <div>
                  <p className="text-xs font-bold uppercase text-gray-500">Name</p>
                  <p className="mt-1 text-sm text-gray-900">{resumeAnalysis.full_name || "Not found"}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-gray-500">Headline</p>
                  <p className="mt-1 text-sm text-gray-900">{resumeAnalysis.headline || "Not found"}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-gray-500">About</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm text-gray-900">{resumeAnalysis.bio || "Not found"}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-gray-500">Skills</p>
                  <p className="mt-1 text-sm text-gray-900">{resumeAnalysis.skills?.join(", ") || "Not found"}</p>
                </div>
                <div>
                  <p className="text-xs font-bold uppercase text-gray-500">Research interests</p>
                  <p className="mt-1 text-sm text-gray-900">{resumeAnalysis.research_interests?.join(", ") || "Not found"}</p>
                </div>
              </div>
            )}
          </section>

          <div className="h-px bg-gray-100" />

          <section className="space-y-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#5C1FD0]">03 / YOUR WORK</p>
              <h2 className="mt-2 text-2xl font-black text-[#252829]">Research project</h2>
              <p className="mt-2 text-sm leading-6 text-gray-500">
                Upload your project report, image or text file. AI will suggest a title, description and technologies.
              </p>
            </div>

            <div>
              <label className={labelClass}>Project Title</label>
              <input value={projectTitle} onChange={(e) => setProjectTitle(e.target.value)} placeholder="Enter your project name" className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Project Description</label>
              <textarea value={projectDescription} onChange={(e) => setProjectDescription(e.target.value)} rows={5} placeholder="Describe your project, its purpose and what you built..." className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Technologies Used</label>
              <input value={projectTechnologies} onChange={(e) => setProjectTechnologies(e.target.value)} placeholder="Python, TensorFlow, React..." className={inputClass} />
              <p className="mt-2 text-xs text-gray-400">AI suggestions are editable. Separate technologies with commas.</p>
            </div>

            <div>
              <label className={labelClass}>Project Link</label>
              <input type="url" value={projectUrl} onChange={(e) => setProjectUrl(e.target.value)} placeholder="https://github.com/your-project" className={inputClass} />
            </div>

            <div className="rounded-2xl border border-[#DCD2F5] bg-[#F8F6FF] p-5">
              <label className={labelClass}>Upload Project File</label>
              <p className="mt-1 text-xs leading-5 text-gray-500">
                PDF, PNG, JPG, ZIP or TXT. Maximum 10 MB. AI analysis supports PDF, PNG, JPG and TXT.
              </p>

              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg,.zip,.txt"
                onChange={(e) => setSelectedProjectFile(e.target.files?.[0] || null)}
                className="mt-4 block w-full text-sm text-gray-700"
              />

              {projectFilePath && (
                <p className="mt-3 text-sm font-medium text-green-700">
                  ✓ Project file uploaded successfully.
                </p>
              )}

              <button
                type="button"
                onClick={handleProjectUpload}
                disabled={uploadingProject || !selectedProjectFile}
                className="mt-5 rounded-full bg-[#2F1AA3] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#5C1FD0] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploadingProject ? "Uploading & analysing..." : "Upload & Analyse Project"}
              </button>
            </div>

            {projectAnalysis && (
              <div className="space-y-4 rounded-2xl border border-green-200 bg-green-50 p-5">
                <div>
                  <h3 className="font-bold text-green-900">
                    <span className="mr-2">✓</span> Gemini project analysis results
                  </h3>
                  <p className="mt-1 text-xs text-green-800">
                    Your AI-generated results are shown below and have been filled into the editable fields above.
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Generated project title</p>
                  <p className="mt-1 font-semibold text-gray-900">
                    {projectAnalysis.project_title || "Not identified"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Generated description</p>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-gray-800">
                    {projectAnalysis.project_description || "Not identified"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500">Technologies identified</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {projectAnalysis.technologies?.length ? (
                      projectAnalysis.technologies.map((technology, index) => (
                        <span key={`${technology}-${index}`} className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-[#5C1FD0]">
                          {technology}
                        </span>
                      ))
                    ) : (
                      <p className="text-sm text-gray-600">No technologies identified.</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </section>

          <div className="h-px bg-gray-100" />

          <section className="rounded-2xl border border-gray-200 p-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#5C1FD0]">04 / VISIBILITY</p>
            <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm leading-6 text-gray-700">
              <input
                type="checkbox"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#5C1FD0]"
              />
              <span>
                I agree to show my profile in the Buildemics public directory. I understand I can turn this off at any time.
              </span>
            </label>
          </section>

          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-[#5C1FD0] py-4 font-bold text-white transition hover:bg-[#2F1AA3] disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save Profile →"}
          </button>

          {message && (
            <p className="rounded-xl bg-[#F4F2FF] p-4 text-sm leading-6 text-[#2F1AA3]">
              {message}
            </p>
          )}

          <Link href="/" className="block text-center text-sm font-semibold text-[#5C1FD0] hover:text-[#2F1AA3]">
            ← Back to Home
          </Link>
        </form>
      </div>
    </main>
  );
}
