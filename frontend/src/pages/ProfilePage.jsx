import React, { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ArrowLeft, Camera, CheckCircle2, LockKeyhole } from "lucide-react";
import StudentAvatar from "../components/StudentAvatar";
import { useAuth } from "../context/AuthContext";
import { profileAPI } from "../services/api";

const contactFields = [
  {
    name: "phone_number",
    label: "Phone number",
    autoComplete: "tel",
    placeholder: "+234 803 123 4567",
    maxLength: 30,
  },
  {
    name: "city",
    label: "City",
    autoComplete: "address-level2",
    placeholder: "Ibadan",
    maxLength: 100,
  },
  {
    name: "country",
    label: "Country",
    autoComplete: "country-name",
    placeholder: "Nigeria",
    maxLength: 100,
  },
];

const inputStyle =
  "block w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3.5 py-3 text-base text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50";
const labelStyle = "mb-1.5 block text-sm font-semibold text-slate-800";
const phoneHelp =
  "Use 7 to 15 digits. You can include a country code, such as +234.";
const fieldErrors = {
  phone_number: phoneHelp,
  city: "Enter your city on one line, up to 100 characters.",
  country: "Enter your country on one line, up to 100 characters.",
};

function valuesOf(profile) {
  return {
    phone_number: profile.phone_number ?? "",
    city: profile.city ?? "",
    country: profile.country ?? "",
    bio: profile.bio ?? "",
  };
}

function dashboardPath(role) {
  if (role === "admin") return "/admin";
  if (role === "instructor") return "/instructor";
  return "/dashboard";
}

export default function ProfilePage() {
  const { user, loading, isAuthenticated, updateProfilePhoto } = useAuth();
  const [profile, setProfile] = useState(null);
  const [draft, setDraft] = useState(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [retry, setRetry] = useState(0);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState("");
  const [photoMessage, setPhotoMessage] = useState("");
  const [photoError, setPhotoError] = useState("");
  const userId = user?.id;

  useEffect(() => {
    if (!userId) return;
    let active = true;
    setLoadFailed(false);
    profileAPI
      .getMe()
      .then(({ data }) => {
        if (!active) return;
        if (data.id !== userId) throw new Error("Session changed");
        setProfile(data);
        setDraft(valuesOf(data));
        updateProfilePhoto(userId, data.avatar_url);
      })
      .catch(() => {
        if (active) setLoadFailed(true);
      });
    return () => {
      active = false;
    };
  }, [userId, retry, updateProfilePhoto]);

  if (!loading && !isAuthenticated)
    return <Navigate replace to="/login?next=%2Fprofile" />;
  const back = (
    <Link
      to={dashboardPath(user?.role)}
      className="inline-flex items-center gap-2 text-sm font-semibold text-[#07509A] hover:underline"
    >
      <ArrowLeft size={17} aria-hidden="true" /> Back to dashboard
    </Link>
  );
  if (loadFailed) {
    return (
      <main className="mx-auto max-w-3xl p-6">
        {back}
        <p className="mb-3 mt-8" role="alert">
          We couldn’t load your profile.
        </p>
        <button
          type="button"
          className="font-semibold text-blue-800 underline"
          onClick={() => setRetry((n) => n + 1)}
        >
          Try again
        </button>
      </main>
    );
  }
  if (loading || !profile || profile.id !== userId || !draft) {
    return (
      <p className="mx-auto max-w-3xl p-6" role="status">
        Loading profile…
      </p>
    );
  }

  const saved = valuesOf(profile);
  const changes = Object.fromEntries(
    Object.entries(draft).filter(([key, value]) => value !== saved[key]),
  );
  const changed = Object.keys(changes).length > 0;
  const busy = uploading || saving;

  function edit(event) {
    const { name, value } = event.target;
    setDraft((current) => ({ ...current, [name]: value }));
    setError("");
    setStatus("");
    if (name === invalid) setInvalid("");
  }

  async function upload(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || busy) return;
    setPhotoMessage("");
    setPhotoError("");
    if (
      !["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(
        file.type,
      )
    ) {
      setPhotoError("Choose a JPG, PNG or WebP image.");
      return;
    }
    const form = new FormData();
    form.append("file", file);
    setUploading(true);
    try {
      const { data } = await profileAPI.uploadAvatar(form);
      if (!data.avatar_url || data.id !== userId)
        throw new Error("Photo unavailable");
      // Uploads save immediately. Never replace the student's unsaved form.
      setProfile((current) => ({ ...current, avatar_url: data.avatar_url }));
      updateProfilePhoto(data.id, data.avatar_url);
      setPhotoMessage("Profile picture updated.");
    } catch {
      setPhotoError("Couldn’t upload your picture. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  async function save(event) {
    event.preventDefault();
    if (busy || !changed) return;
    const form = event.currentTarget;
    setError("");
    setStatus("");
    setInvalid("");
    const phone = draft.phone_number.trim();
    if (
      "phone_number" in changes &&
      phone &&
      !/^(?:\+[1-9][0-9]{6,14}|[0-9]{7,15})$/.test(
        phone.replace(/[ ().-]/g, ""),
      )
    ) {
      setInvalid("phone_number");
      form.elements.namedItem("phone_number").focus();
      return;
    }

    setSaving(true);
    try {
      const { data } = await profileAPI.updateMe(changes);
      // An earlier backend silently ignored JSON form updates.
      if (
        data.id !== userId ||
        !contactFields.every((field) => field.name in data)
      ) {
        setError(
          "Your changes couldn’t be confirmed. Please contact the academy.",
        );
        return;
      }
      setProfile(data);
      setDraft(valuesOf(data));
      updateProfilePhoto(data.id, data.avatar_url);
      setStatus("Profile saved.");
    } catch (err) {
      const detail = err.response?.data?.detail;
      const field = Array.isArray(detail) ? detail[0]?.loc?.[1] : "";
      if (contactFields.some((item) => item.name === field)) {
        setInvalid(field);
        requestAnimationFrame(() => form.elements.namedItem(field)?.focus());
      } else {
        setError("Couldn’t save your changes. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-5 text-slate-900 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-3xl">
        {back}
        <h1 className="mb-5 mt-4 text-3xl font-bold text-[#102B5B]">
          My Profile
        </h1>
        <section
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
          aria-label="Student profile"
        >
          <header className="border-b border-slate-200 bg-[#102B5B] px-5 py-6 text-white sm:px-8">
            <div className="flex flex-wrap items-center gap-4">
              <StudentAvatar
                user={profile}
                className="h-16 w-16 text-2xl ring-2 ring-white/80 sm:h-20 sm:w-20"
              />
              <div className="min-w-0 flex-1">
                <p className="break-words text-xl font-bold">
                  {profile.name || profile.full_name}
                </p>
                <p className="mt-1 text-sm text-blue-100 [overflow-wrap:anywhere]">
                  {profile.email}
                </p>
              </div>
              <div className="w-full sm:w-auto">
                <label className="flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-bold text-[#07509A] hover:bg-blue-50 focus-within:ring-2 focus-within:ring-sky-300 focus-within:ring-offset-2 focus-within:ring-offset-blue-950">
                  <Camera size={17} aria-hidden="true" />
                  {uploading ? "Uploading…" : "Upload Picture"}
                  <input
                    className="sr-only"
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={upload}
                    disabled={busy}
                    aria-describedby="photo-info"
                  />
                </label>
                <p
                  id="photo-info"
                  className="mt-2 text-center text-xs text-blue-100"
                >
                  JPG, PNG or WebP
                </p>
              </div>
            </div>
            {photoError && (
              <p role="alert" className="mt-3 text-sm text-orange-100">
                {photoError}
              </p>
            )}
            {photoMessage && (
              <p role="status" className="mt-3 text-sm text-blue-100">
                {photoMessage}
              </p>
            )}
          </header>

          <form onSubmit={save} className="px-5 py-6 sm:px-8">
            <fieldset className="min-w-0" disabled={saving}>
              <legend className="text-lg font-bold text-[#102B5B]">
                Contact details
              </legend>
              <p className="mt-1 flex items-start gap-1.5 text-sm leading-5 text-slate-600">
                <LockKeyhole
                  size={14}
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                These optional details stay off your testimonials and public
                alumni profile.
              </p>
              <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {contactFields.map(({ name, label, ...props }) => {
                  const isPhone = name === "phone_number";
                  const hasError = invalid === name;
                  return (
                    <div
                      key={name}
                      className={isPhone ? "sm:col-span-2" : "min-w-0"}
                    >
                      <label htmlFor={name} className={labelStyle}>
                        {label}
                      </label>
                      <input
                        id={name}
                        name={name}
                        type={isPhone ? "tel" : "text"}
                        {...props}
                        value={draft[name]}
                        onChange={edit}
                        aria-invalid={hasError}
                        aria-describedby={
                          isPhone || hasError ? name + "-help" : undefined
                        }
                        className={inputStyle}
                      />
                      {(hasError || isPhone) && (
                        <p
                          id={name + "-help"}
                          role={hasError ? "alert" : undefined}
                          className={`mt-1.5 text-sm ${hasError ? "font-semibold text-red-700" : "text-slate-500"}`}
                        >
                          {hasError
                            ? fieldErrors[name]
                            : "Local and international numbers are accepted."}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </fieldset>

            <div className="mt-5">
              <label htmlFor="bio" className={labelStyle}>
                Bio
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={3}
                value={draft.bio}
                onChange={edit}
                disabled={saving}
                placeholder="Tell us a little about yourself…"
                className={inputStyle}
              />
            </div>
            <div className="mt-5 flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:items-center sm:justify-between">
              {error ? (
                <p role="alert" className="text-sm text-red-700">
                  {error}
                </p>
              ) : (
                <p
                  role="status"
                  className="flex items-center gap-1.5 text-sm text-slate-600"
                >
                  {status && (
                    <CheckCircle2
                      size={17}
                      className="text-emerald-700"
                      aria-hidden="true"
                    />
                  )}
                  {status || (changed ? "You have unsaved changes." : "")}
                </p>
              )}
              <button
                type="submit"
                disabled={busy || !changed}
                className="min-h-11 shrink-0 rounded-lg bg-[#07509A] px-6 py-3 font-bold text-white hover:bg-[#103E74] focus-visible:outline-blue-700 disabled:cursor-default disabled:bg-slate-500"
              >
                {saving ? "Saving…" : "Save Profile"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
