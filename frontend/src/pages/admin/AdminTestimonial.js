import React, { useState, useEffect, useCallback } from "react";
import api from "../../services/api";
import {
  StoryCard,
  Choose,
  Problem,
  explain,
} from "../../components/StoryElements";

const labels = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

export default function AdminTestimonial() {
  const [filter, show] = useState("pending");
  const [rows, set] = useState([]);
  const [busy, lock] = useState(true);
  const [error, fail] = useState(""),
    [message, notice] = useState("");
  const load = useCallback(async () => {
    lock(true);
    fail("");
    try {
      set(
        (
          await api.get("/testimonials/admin", {
            params: { status: filter || undefined },
          })
        ).data,
      );
    } catch (e) {
      fail(explain(e));
      set([]);
    } finally {
      lock(false);
    }
  }, [filter]);
  useEffect(() => {
    load();
  }, [load]);
  const update = async (story, changes) => {
    if (busy) return;
    lock(true);
    notice("");
    fail("");
    try {
      await api.patch("/testimonials/" + encodeURIComponent(story.id), {
        revision: story.revision,
        ...changes,
      });
      notice("Review saved.");
      await load();
    } catch (e) {
      lock(false);
      fail(explain(e));
    }
  };
  return (
    <main className="oda-admin-stories">
      <div className="oda-wrap">
        <div className="oda-admin-top">
          <a href="/admin">Admin dashboard</a>
          <a href="/testimonials">View public stories</a>
        </div>
        <h1>Review testimonials</h1>
        <div className="oda-admin-top">
          <span>
            Check public names, photos and linked videos before approval.
          </span>
          <Choose
            label="Filter testimonials"
            value={filter}
            change={(s) => {
              show(s);
              notice("");
              set([]);
            }}
            disabled={busy}
            options={[["", "All stories"], ...Object.entries(labels)]}
          />
        </div>
        {error && <Problem text={error} retry={load} />}
        <p role="status">{busy ? "Loading…" : message}</p>
        {!busy && !error && !rows.length && (
          <div className="oda-state">No stories in this view.</div>
        )}
        <div className="oda-grid">
          {rows.map((s) => (
            <StoryCard key={s.id} story={s} full>
              <div className="oda-note">
                {labels[s.status]} ·{" "}
                {new Date(s.created_at).toLocaleDateString("en-GB")}
                {s.is_featured ? " · Featured" : ""}
              </div>
              {s.status !== "withdrawn" && (
                <div className="oda-actions">
                  {s.status !== "approved" && (
                    <button
                      type="button"
                      disabled={busy}
                      className="oda-primary"
                      onClick={() => update(s, { status: "approved" })}
                    >
                      Approve
                    </button>
                  )}
                  {s.status === "approved" && (
                    <button
                      type="button"
                      disabled={busy}
                      className="oda-primary"
                      onClick={() => update(s, { is_featured: !s.is_featured })}
                    >
                      {s.is_featured ? "Remove feature" : "Feature story"}
                    </button>
                  )}
                  {s.status === "approved" && (
                    <button
                      type="button"
                      disabled={busy}
                      className="oda-subtle"
                      onClick={() => update(s, { status: "pending" })}
                    >
                      Unpublish
                    </button>
                  )}
                  {s.status === "pending" && (
                    <button
                      type="button"
                      disabled={busy}
                      className="oda-subtle"
                      onClick={() => update(s, { status: "rejected" })}
                    >
                      Reject
                    </button>
                  )}
                </div>
              )}
            </StoryCard>
          ))}
        </div>
      </div>
    </main>
  );
}
