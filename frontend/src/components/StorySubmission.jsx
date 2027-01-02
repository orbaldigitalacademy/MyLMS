import React, { useEffect, useState, useCallback } from "react";
import { Star, CircleCheck, Link as LinkIcon, ShieldCheck } from "lucide-react";
import {
  Modal,
  StoryCard,
  Face,
  Choose,
  Problem,
  explain,
} from "./StoryElements";

export default function StorySubmission({
  close,
  refresh,
  section,
  service,
  preview,
}) {
  const [profile, setProfile] = useState(null);
  const [step, go] = useState(section);
  const [error, fail] = useState("");
  const [busy, lock] = useState(false);
  const [rating, rate] = useState(0),
    [hover, highlight] = useState(0);
  const [text, write] = useState(""),
    [video, link] = useState(""),
    [adding, add] = useState(false);
  const [course, choose] = useState(""),
    [visibility, display] = useState("short");
  const [photo, show] = useState(false),
    [consent, agree] = useState(false);
  const [removing, remove] = useState("");
  const load = useCallback(async () => {
    lock(true);
    fail("");
    try {
      const { data } = await service.get("/testimonials/me");
      setProfile(data);
    } catch (e) {
      fail(explain(e));
    } finally {
      lock(false);
    }
  }, [service]);
  useEffect(() => {
    load();
  }, [load]);
  const selected = profile?.courses.find((c) => c.id === course);
  const identity = {
    user_name: profile?.names[visibility],
    avatar_url: visibility !== "private" && photo ? profile?.avatar_url : null,
  };
  const draft = {
    ...identity,
    content: text.trim(),
    rating,
    course_title: selected?.title,
    verified_enrollment: !!selected,
  };
  const stepTitle = {
    write: "Share your story",
    review: "Preview your story",
    mine: "My stories",
    done: "Story submitted",
  };
  const change = (next) => {
    fail("");
    agree(false);
    go(next);
  };
  const submit = async () => {
    if (busy || !consent || !rating || !text.trim()) return;
    fail("");
    lock(true);
    try {
      await service.post("/testimonials", {
        content: text.trim(),
        video_url: adding ? video.trim() || null : null,
        rating,
        course_id: selected?.id || null,
        name_visibility: visibility,
        show_photo: photo && visibility !== "private",
        consent,
        profile_version: profile.profile_version,
      });
      change("done");
    } catch (e) {
      if (e.response?.status === 409) {
        change("write");
        show(false);
        choose("");
        await load();
      }
      fail(explain(e));
    } finally {
      lock(false);
    }
  };
  const withdraw = async (id) => {
    if (busy) return;
    lock(true);
    fail("");
    try {
      await service.post(
        "/testimonials/" + encodeURIComponent(id) + "/withdraw",
      );
      setProfile({
        ...profile,
        stories: profile.stories.filter((t) => t.id !== id),
      });
      remove("");
      refresh();
    } catch (e) {
      fail(explain(e));
    } finally {
      lock(false);
    }
  };
  return (
    <Modal title={stepTitle[step]} close={close} locked={busy}>
      {preview && (
        <p className="oda-note">Demo account · Changes stay in this preview.</p>
      )}
      {!profile && busy && <p role="status">Loading your LMS profile…</p>}
      {!profile && error && <Problem text={error} retry={load} />}
      {profile && step === "write" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (rating && text.trim()) change("review");
          }}
        >
          <div className="oda-owner">
            <Face story={identity} />
            <div>
              <strong>{identity.user_name}</strong>
              <p>Choose how your name appears in the next step.</p>
            </div>
          </div>
          <fieldset className="oda-score">
            <legend>How would you rate your experience?</legend>
            <div onMouseLeave={() => highlight(0)}>
              {[1, 2, 3, 4, 5].map((n) => (
                <label
                  key={n}
                  onMouseEnter={() => highlight(n)}
                  className={(hover || rating) >= n ? "lit" : ""}
                >
                  <input
                    required
                    type="radio"
                    name="rating"
                    value={n}
                    aria-label={n + (n === 1 ? " star" : " stars")}
                    checked={rating === n}
                    onChange={() => rate(n)}
                  />
                  <Star aria-hidden="true" size={31} strokeWidth={1.6} />
                </label>
              ))}
              <span>
                {
                  [
                    "Choose a rating",
                    "Poor",
                    "Fair",
                    "Good",
                    "Very good",
                    "Excellent",
                  ][hover || rating]
                }
              </span>
            </div>
          </fieldset>
          {profile.courses.length > 0 && (
            <div className="oda-field">
              <span>
                Course <em>Optional</em>
              </span>
              <Choose
                label="Course"
                value={course}
                change={choose}
                options={[
                  ["", "Keep my course private"],
                  ...profile.courses.map((c) => [c.id, c.title]),
                ]}
              />
            </div>
          )}
          <label className="oda-field">
            <span>
              Your story <em>{text.length} / 1800</em>
            </span>
            <textarea
              autoComplete="off"
              rows={5}
              required
              maxLength={1800}
              value={text}
              onChange={(e) => write(e.target.value)}
              placeholder="What did you learn? Tell us about something you can do now that you couldn’t before."
            />
          </label>
          <button
            className="oda-inline"
            type="button"
            aria-expanded={adding}
            onClick={() => add(!adding)}
          >
            <LinkIcon size={16} />
            {adding ? "Remove video" : "Add a video link"}
          </button>
          {adding && (
            <label className="oda-field">
              <span>Video link</span>
              <input
                type="url"
                placeholder="https://"
                maxLength={1500}
                value={video}
                onChange={(e) => link(e.target.value)}
              />
              <small>
                Use YouTube or a direct HTTPS link to an MP4 or WebM video.
              </small>
            </label>
          )}
          {error && <Problem text={error} />}
          <div className="oda-actions">
            <button className="oda-subtle" type="button" onClick={close}>
              Cancel
            </button>
            <button
              className="oda-primary"
              disabled={!rating || !text.trim() || busy}
            >
              Preview story
            </button>
          </div>
        </form>
      )}
      {profile && step === "review" && (
        <>
          <div className="oda-field">
            <span>Public name</span>
            <Choose
              label="Public name"
              value={visibility}
              change={(v) => {
                display(v);
                agree(false);
                if (v === "private") show(false);
              }}
              options={[
                ["short", profile.names.short + " · First name and initial"],
                ["full", profile.names.full + " · Full name"],
                ["private", "Orbal student · Hide my name"],
              ]}
            />
          </div>
          {profile.avatar_url && visibility !== "private" && (
            <label className="oda-agree">
              <input
                type="checkbox"
                checked={photo}
                onChange={(e) => {
                  show(e.target.checked);
                  agree(false);
                }}
              />
              Use my LMS profile photo
            </label>
          )}
          <StoryCard full story={draft}>
            {adding && video.trim() && (
              <p className="oda-note">Video link · {video.trim()}</p>
            )}
          </StoryCard>
          <p className="oda-info">
            <ShieldCheck size={19} />{" "}
            <span>
              We keep your account details private. Check that your story and
              video reveal only what you want to share.
            </span>
          </p>
          <label className="oda-agree">
            <input
              type="checkbox"
              disabled={busy}
              checked={consent}
              onChange={(e) => agree(e.target.checked)}
            />
            I agree to Orbal displaying this story and the details shown above
            on its public website after approval.
          </label>
          {error && <Problem text={error} />}
          <div className="oda-actions">
            <button
              type="button"
              className="oda-subtle"
              disabled={busy}
              onClick={() => change("write")}
            >
              Edit story
            </button>
            <button
              type="button"
              className="oda-primary"
              disabled={busy || !consent}
              onClick={submit}
            >
              {busy ? "Sending…" : "Submit for review"}
            </button>
          </div>
        </>
      )}
      {profile && step === "done" && (
        <div className="oda-success" role="status">
          <CircleCheck size={52} />
          <h3>Thank you for sharing.</h3>
          <p>
            {preview
              ? "This demonstration did not send anything to Orbal."
              : "Your story is waiting for administrator approval. Check its status or withdraw it under My stories."}
          </p>
          <button type="button" className="oda-primary" onClick={close}>
            Done
          </button>
        </div>
      )}
      {profile && step === "mine" && (
        <>
          <p className="oda-note">
            Withdrawing a story removes it from public view and stops any
            pending review.
          </p>
          {error && <Problem text={error} />}
          {profile.stories.length === 0 && <p>You have no stories here yet.</p>}
          {profile.stories.map((s) => (
            <StoryCard key={s.id} story={s} full>
              <div className="oda-actions">
                <strong>
                  {
                    {
                      approved: "Published",
                      pending: "Under review",
                      rejected: "Not approved",
                    }[s.status]
                  }
                </strong>
                {removing !== s.id && (
                  <button
                    type="button"
                    className="oda-inline"
                    onClick={() => remove(s.id)}
                  >
                    Withdraw
                  </button>
                )}
              </div>
              {removing === s.id && (
                <div className="oda-actions">
                  <button
                    type="button"
                    className="oda-subtle"
                    disabled={busy}
                    onClick={() => remove("")}
                  >
                    Keep story
                  </button>
                  <button
                    type="button"
                    className="oda-danger"
                    disabled={busy}
                    onClick={() => withdraw(s.id)}
                  >
                    Confirm withdrawal
                  </button>
                </div>
              )}
            </StoryCard>
          ))}
        </>
      )}
    </Modal>
  );
}
