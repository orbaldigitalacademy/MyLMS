import React, { useEffect, useRef, useState } from "react";
import {
  PencilLine,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Filter,
  Search,
  X,
  Star,
  Menu,
  CircleUserRound,
  Play,
  Quote,
} from "lucide-react";
import {
  Stars,
  Face,
  Course,
  StoryCard,
  Modal,
  Choose,
  Problem,
} from "./StoryElements";
import StorySubmission from "./StorySubmission";

const defaults = {
  rating: "",
  course: "",
  order: "featured",
  q: "",
  videos: false,
};

function Navigation({ viewer, preview, logo }) {
  const [open, toggle] = useState(false);
  const root = preview ? "https://www.orbalacademy.com" : "";
  const account =
    viewer?.role === "admin"
      ? "/admin"
      : viewer?.role === "instructor"
        ? "/instructor"
        : "/dashboard";
  const links = [
    ["/courses", "Courses"],
    ["/testimonials", "Testimonials"],
    ["/alumni/directory", "Alumni directory"],
    ["/verify", "Verify certificate"],
  ];
  return (
    <header className="oda-header">
      <div className="oda-wrap">
        <a className="oda-brand" href={root + "/"}>
          <img src={logo} alt="" width="45" height="45" />
          <span>Orbal Digital Academy</span>
        </a>
        <nav aria-label="Main navigation" className={open ? "is-open" : ""}>
          {links.map(([p, label]) => (
            <a
              key={p}
              href={p === "/testimonials" ? "#student-stories" : root + p}
              onClick={() => toggle(false)}
              aria-current={p === "/testimonials" ? "page" : undefined}
            >
              {label}
            </a>
          ))}
          <a
            className="oda-mobile"
            href={root + (viewer ? account : "/login?next=/testimonials")}
          >
            {viewer ? "Dashboard" : "Sign in"}
          </a>
        </nav>
        {preview ? (
          <span className="oda-demo">Design preview</span>
        ) : (
          <a
            className="oda-auth"
            href={viewer ? account : "/login?next=/testimonials"}
          >
            <CircleUserRound size={19} />
            {viewer ? "Dashboard" : "Sign in"}
          </a>
        )}
        <button
          className="oda-mobile oda-icon"
          type="button"
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => toggle(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}

function Highlights({ stories, read, index, set }) {
  const i = index % stories.length;
  const item = stories[i];
  const words = item.content.trim();
  const short = words.length > 191 || words.split("\n").length > 3;
  const excerpt = short
    ? words
        .replace(/\s+/g, " ")
        .slice(0, 177)
        .replace(/\s+\S*$/, "") + "…"
    : words;
  return (
    <section className="oda-feature" aria-label="Student spotlight">
      <div className="oda-feature-text" aria-live="polite" aria-atomic="true">
        <div className="oda-feature-label">
          <Quote size={24} fill="currentColor" />
          {item.is_featured ? "Featured story" : "Latest story"}
        </div>
        <blockquote>{excerpt}</blockquote>
        <div className="oda-credit">
          <Face story={item} />
          <div>
            <strong>{item.user_name}</strong>
            <Stars value={item.rating} size={17} />
          </div>
          <Course story={item} />
        </div>
        {(short || item.video_url) && (
          <button className="oda-feature-read" onClick={() => read(item)}>
            {item.video_url && <Play size={15} />}Read full story
          </button>
        )}
      </div>
      <Face story={item} large />
      {stories.length > 1 && (
        <div className="oda-step">
          <button
            type="button"
            aria-label="Previous featured story"
            onClick={() => set((i + stories.length - 1) % stories.length)}
          >
            <ChevronLeft />
          </button>
          <span>
            {i + 1} / {stories.length}
          </span>
          <button
            type="button"
            aria-label="Next featured story"
            onClick={() => set((i + 1) % stories.length)}
          >
            <ChevronRight />
          </button>
        </div>
      )}
    </section>
  );
}

function RatingDetails({ summary, filter }) {
  return (
    <div className="oda-dist">
      <p>
        Based on {summary.total} published{" "}
        {summary.total === 1 ? "review" : "reviews"}. Choose a rating to see the
        stories.
      </p>
      {[5, 4, 3, 2, 1].map((n) => {
        const count = summary.counts[n] || 0;
        return (
          <button
            type="button"
            key={n}
            disabled={!count}
            aria-label={
              n +
              (n === 1 ? " star, " : " stars, ") +
              count +
              (count === 1 ? " review" : " reviews")
            }
            onClick={() => filter(String(n))}
          >
            <span>
              {n} <Star size={16} fill="currentColor" />
            </span>
            <span className="oda-bar">
              <span style={{ width: (100 * count) / summary.total + "%" }} />
            </span>
            <b>{count}</b>
          </button>
        );
      })}
    </div>
  );
}

export default function StudentStories({
  service,
  viewer,
  loading = false,
  preview = false,
  logo = "/images/logo.jpg",
}) {
  const [dialog, open] = useState(""),
    [reading, read] = useState(null);
  const [data, set] = useState(null),
    [problem, fail] = useState(false),
    [busy, wait] = useState(true);
  const [filter, setFilter] = useState(defaults),
    [search, type] = useState(""),
    [page, paginate] = useState(1),
    [revision, bump] = useState(0);
  const [backToResults, focusResults] = useState(false);
  const results = useRef(null);
  const [expanded, expand] = useState(false);
  useEffect(() => {
    if (loading || preview) return;
    const url = new URL(window.location.href);
    if (viewer && url.searchParams.get("share") === "1") {
      open("write");
      url.searchParams.delete("share");
      window.history.replaceState(
        window.history.state,
        "",
        url.pathname + url.search + url.hash,
      );
    }
  }, [viewer, loading, preview]);
  useEffect(() => {
    if (search.trim() === filter.q) return;
    const h = setTimeout(() => {
      paginate(1);
      setFilter((f) => ({ ...f, q: search.trim() }));
    }, 260);
    return () => clearTimeout(h);
  }, [search, filter.q]);
  useEffect(() => {
    let valid = true;
    wait(true);
    fail(false);
    const params = { page, limit: 10, overview: true, order: filter.order };
    for (const k of ["q", "course", "rating", "videos"])
      if (filter[k]) params[k] = filter[k];
    service
      .get("/testimonials", { params, timeout: 15000 })
      .then(({ data: d }) => {
        if (!valid) return;
        if (!d.summary || !Array.isArray(d.data))
          throw Error("Unexpected testimonials API");
        set((last) => ({
          ...d,
          data:
            page === 1
              ? d.data
              : [
                  ...new Map(
                    [...(last?.data || []), ...d.data].map((x) => [x.id, x]),
                  ).values(),
                ],
        }));
      })
      .catch((e) => {
        if (valid) fail(true);
      })
      .finally(() => {
        if (valid) wait(false);
      });
    return () => {
      valid = false;
    };
  }, [service, filter, page, revision]);
  useEffect(() => {
    if (backToResults && !busy) {
      results.current?.focus({ preventScroll: true });
      results.current?.scrollIntoView({ block: "start" });
      focusResults(false);
    }
  }, [backToResults, busy]);
  const retry = () => bump((x) => x + 1);
  const refresh = () => {
    paginate(1);
    retry();
  };
  const update = (next) => {
    paginate(1);
    setFilter((f) => ({ ...f, ...next }));
  };
  const reset = () => {
    type("");
    update(defaults);
    expand(false);
  };
  const active =
    filter.q ||
    filter.rating ||
    filter.course ||
    filter.videos ||
    filter.order !== "featured";
  const rows = data?.data || [],
    summary = data?.summary;
  const featured = rows.filter((s) => s.is_featured).slice(0, 5);
  const leads =
    active || rows.length < 2
      ? []
      : featured.length
        ? featured
        : rows.slice(0, 1);
  const [index, move] = useState(0);
  const lead = leads.length ? leads[index % leads.length] : null;
  const list = lead ? rows.filter((x) => x.id !== lead.id) : rows;
  const share = () => {
    if (!viewer) open("login");
    else open("write");
  };
  const chooseRating = (r) => {
    type("");
    update({ ...defaults, rating: r });
    open("");
    expand(true);
    focusResults(true);
  };
  const close = () => {
    open("");
    read(null);
  };
  const extraFilters = !!data?.courses?.length || data?.has_videos;
  return (
    <div className="oda-stories" id="student-stories">
      <Navigation viewer={viewer} preview={preview} logo={logo} />
      <main className="oda-wrap">
        <div className="oda-intro">
          <div>
            <h1>Student testimonials</h1>
            {summary?.total > 0 && (
              <button
                type="button"
                className="oda-summary"
                onClick={() => open("ratings")}
                aria-label={
                  summary.average_rating.toFixed(1) +
                  " out of 5, " +
                  summary.total +
                  " reviews. View rating breakdown"
                }
              >
                <strong>{summary.average_rating.toFixed(1)}</strong>
                <Stars value={summary.average_rating} size={19} />
                <span>
                  {summary.total} {summary.total === 1 ? "review" : "reviews"}
                </span>
                <ChevronDown size={16} />
              </button>
            )}
          </div>
          <div className="oda-cta">
            {viewer && (
              <button
                className="oda-quiet"
                type="button"
                onClick={() => open("mine")}
              >
                My stories
              </button>
            )}
            <button
              type="button"
              disabled={loading}
              className="oda-primary"
              onClick={share}
            >
              <PencilLine size={18} />
              Share your story
            </button>
          </div>
        </div>
        {problem && (
          <Problem
            text="We couldn’t load the stories. Check your connection and try again."
            retry={retry}
          />
        )}
        {busy && !data && (
          <div className="oda-state" role="status">
            Loading testimonials…
          </div>
        )}
        {!!lead && (
          <Highlights stories={leads} read={read} index={index} set={move} />
        )}
        {data && (
          <section
            ref={results}
            tabIndex={-1}
            className="oda-results"
            aria-label="Testimonials"
            aria-busy={busy}
          >
            {summary.total > 0 && (
              <>
                <div className="oda-toolbar">
                  <h2>
                    {active
                      ? "Matching stories"
                      : lead
                        ? "More stories"
                        : "Student reviews"}
                  </h2>
                  <div className="oda-tools">
                    <label className="oda-search">
                      <Search size={17} />
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => type(e.target.value)}
                        maxLength={90}
                        placeholder="Search stories"
                        aria-label="Search stories"
                      />
                    </label>
                    <button
                      type="button"
                      className="oda-filter-toggle"
                      aria-expanded={expanded}
                      onClick={() => expand((v) => !v)}
                    >
                      <Filter size={16} />
                      Filters
                      {filter.rating || filter.course || filter.videos
                        ? " •"
                        : ""}
                    </button>
                    <div
                      className={"oda-options " + (expanded ? "is-open" : "")}
                    >
                      <Choose
                        label="Filter by rating"
                        value={filter.rating}
                        change={(rating) => update({ rating })}
                        options={[
                          ["", "All ratings"],
                          ...[5, 4, 3, 2, 1].map((n) => [
                            String(n),
                            n + (n === 1 ? " star" : " stars"),
                          ]),
                        ]}
                      />
                      <Choose
                        label="Sort stories"
                        value={filter.order}
                        change={(order) => update({ order })}
                        options={[
                          ["featured", "Featured first"],
                          ["new", "Newest first"],
                          ["high", "Highest rated"],
                          ["low", "Lowest rated"],
                        ]}
                      />
                    </div>
                  </div>
                </div>
                {(extraFilters || active) && (
                  <div className="oda-extra">
                    {data.courses.length > 0 && (
                      <Choose
                        label="Filter by course"
                        value={filter.course}
                        change={(course) => update({ course })}
                        options={[
                          ["", "All courses"],
                          ...data.courses.map((c) => [c, c]),
                        ]}
                      />
                    )}
                    {data.has_videos && (
                      <button
                        type="button"
                        className="oda-subtle"
                        aria-pressed={filter.videos}
                        onClick={() => update({ videos: !filter.videos })}
                      >
                        <Play size={15} />
                        Video stories
                      </button>
                    )}
                    {active && (
                      <button
                        type="button"
                        className="oda-inline"
                        onClick={reset}
                      >
                        <X size={16} />
                        Clear filters
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
            <div className="oda-grid">
              {list.map((s) => (
                <StoryCard story={s} key={s.id} onRead={() => read(s)} />
              ))}
            </div>
            {list.length === 0 && !busy && !problem && (
              <div className="oda-state" role="status">
                <h2>
                  {active
                    ? "No matching stories"
                    : "Be the first to share your story"}
                </h2>
                <p>
                  {active
                    ? "Try a different word or remove the filters."
                    : "What have you learned at Orbal Digital Academy?"}
                </p>
                <button
                  type="button"
                  className="oda-subtle"
                  onClick={active ? reset : share}
                >
                  {active ? "Show all stories" : "Share your story"}
                </button>
              </div>
            )}
            {page < data.pages && !problem && (
              <div className="oda-more">
                <button
                  type="button"
                  disabled={busy}
                  className="oda-subtle"
                  onClick={() => paginate((v) => v + 1)}
                >
                  {busy ? "Loading…" : "Load more stories"}
                </button>
              </div>
            )}
          </section>
        )}
        <div className="oda-foot">
          <span>Orbal Digital Academy</span>
          <a
            href={(preview ? "https://www.orbalacademy.com" : "") + "/courses"}
          >
            Explore courses
          </a>
        </div>
      </main>
      {dialog === "ratings" && (
        <Modal title="Rating breakdown" close={close}>
          <RatingDetails summary={summary} filter={chooseRating} />
        </Modal>
      )}
      {dialog === "login" && (
        <Modal title="Share your story" close={close}>
          <p>
            Sign in with your existing Orbal account. You can choose your public
            name, decide whether to show your photo and preview everything
            before you submit.
          </p>
          <div className="oda-actions">
            <button className="oda-subtle" onClick={close}>
              Cancel
            </button>
            <a
              className="oda-primary"
              href="/login?next=%2Ftestimonials%3Fshare%3D1"
            >
              Sign in
            </a>
          </div>
        </Modal>
      )}
      {reading && (
        <Modal title="Student story" close={close}>
          <StoryCard story={reading} full />
        </Modal>
      )}
      {viewer && ["write", "mine"].includes(dialog) && (
        <StorySubmission
          close={close}
          service={service}
          refresh={refresh}
          section={dialog}
          preview={preview}
        />
      )}
    </div>
  );
}
