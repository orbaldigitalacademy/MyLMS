import React, { useEffect, useRef, useState } from "react";
import {
  Star,
  Play,
  X,
  BadgeCheck,
  ChevronDown,
  CircleUserRound,
} from "lucide-react";
import "./studentStories.css";

export function Stars({ value, size = 17 }) {
  return (
    <span
      className="oda-stars"
      role="img"
      aria-label={value + " out of 5 stars"}
    >
      {[0, 1, 2, 3, 4].map((i) => (
        <span className="oda-star" key={i}>
          <Star size={size} fill="currentColor" strokeWidth={1} />
          <span
            style={{
              width:
                Math.round(Math.max(0, Math.min(1, value - i)) * 100) + "%",
            }}
          >
            <Star size={size} fill="currentColor" strokeWidth={1} />
          </span>
        </span>
      ))}
    </span>
  );
}

export function Face({ story, large = false }) {
  const [failed, setFailed] = useState("");
  const name = story.user_name || "Orbal student";
  const src = story.avatar_url;
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
  return (
    <span className={large ? "oda-portrait" : "oda-face"} aria-hidden="true">
      {src && src !== failed ? (
        <img
          loading={large ? "eager" : "lazy"}
          src={src}
          referrerPolicy="no-referrer"
          alt=""
          onError={() => setFailed(src)}
        />
      ) : name === "Orbal student" ? (
        <CircleUserRound size={large ? 100 : 28} />
      ) : (
        <span>{initials}</span>
      )}
    </span>
  );
}

export function Course({ story }) {
  if (!story.course_title) return null;
  return (
    <div className="oda-course">
      <span>{story.course_title}</span>
      {story.verified_enrollment && (
        <span className="oda-check">
          <BadgeCheck size={16} aria-hidden="true" />
          Enrolment verified
        </span>
      )}
    </div>
  );
}

export function Modal({ title, close, children, locked = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    const prior = document.body.style.overflow;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = prior;
    };
  }, []);
  useEffect(() => {
    ref.current.scrollTop = 0;
    ref.current.querySelector("h2")?.focus({ preventScroll: true });
  }, [title]);
  return (
    <dialog
      className="oda-dialog"
      aria-label={title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        if (!locked) close();
      }}
    >
      <div className="oda-box">
        <div className="oda-dialog-head">
          <h2 tabIndex={-1}>{title}</h2>
          <button
            type="button"
            className="oda-icon"
            disabled={locked}
            aria-label="Close"
            onClick={close}
          >
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}

export function Choose({
  label,
  value,
  change,
  options,
  icon,
  disabled = false,
}) {
  return (
    <label className="oda-select">
      {icon}
      <select
        disabled={disabled}
        aria-label={label}
        value={value}
        onChange={(e) => change(e.target.value)}
      >
        {options.map(([v, s]) => (
          <option key={v} value={v}>
            {s}
          </option>
        ))}
      </select>
      <ChevronDown size={16} aria-hidden="true" />
    </label>
  );
}

function Media({ url }) {
  const [play, setPlay] = useState(false);
  const [error, fail] = useState(false);
  if (!url) return null;
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  if (parsed.protocol !== "https:") return null;
  const id =
    parsed.hostname === "www.youtube.com" ? parsed.searchParams.get("v") : null;
  const yt = id && /^[\w-]{11}$/.test(id);
  if (!yt && !/\.(mp4|webm)$/i.test(parsed.pathname)) return null;
  if (!play)
    return (
      <button
        type="button"
        className="oda-inline"
        onClick={() => setPlay(true)}
      >
        <Play size={16} aria-hidden="true" />
        Watch video
      </button>
    );
  if (error) return <p role="status">The video is unavailable.</p>;
  return yt ? (
    <iframe
      className="oda-media"
      title="Student video"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      src={"https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1"}
      allow="autoplay; encrypted-media; picture-in-picture"
    />
  ) : (
    <video
      className="oda-media"
      aria-label="Student video"
      src={url}
      controls
      playsInline
      onError={() => fail(true)}
    />
  );
}

export function StoryCard({ story, full = false, onRead, children }) {
  const long =
    story.content.length > 185 || story.content.split("\n").length > 4;
  return (
    <article className="oda-card">
      <div className="oda-byline">
        <Face story={story} />
        <div>
          <strong>{story.user_name || "Orbal student"}</strong>
          <Stars value={story.rating} size={16} />
        </div>
      </div>
      <Course story={story} />
      <p className="oda-content">
        {!full && long
          ? story.content
              .replace(/\s+/g, " ")
              .slice(0, 177)
              .replace(/\s+\S*$/, "") + "…"
          : story.content}
      </p>
      {full ? (
        <Media url={story.video_url} />
      ) : (
        (long || story.video_url) && (
          <button type="button" onClick={onRead} className="oda-inline">
            {story.video_url ? (
              <>
                <Play size={16} />
                Read and watch
              </>
            ) : (
              "Read full story"
            )}
          </button>
        )
      )}
      {children}
    </article>
  );
}

export function Problem({ text, retry }) {
  return (
    <div className="oda-problem" role="alert">
      {text}
      {retry && (
        <button type="button" className="oda-inline" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  );
}
export function explain(e) {
  const detail = e.response?.data?.detail;
  return typeof detail === "string"
    ? detail
    : "We couldn't complete that request. Please try again.";
}
