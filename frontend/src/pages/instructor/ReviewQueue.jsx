import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import './publication.css';

const states = [
  ['all', 'All reviews'],
  ['awaiting_publication', 'Ready to publish'],
  ['published', 'Published'],
  ['withdrawn', 'Withdrawn'],
];
export default function ReviewQueue() {
  const { user } = useAuth();
  const [data, setData] = useState(null),
    [error, setError] = useState(''),
    [skip, setSkip] = useState(0),
    [state, setState] = useState('all');
  const admin = user?.role === 'admin';
  useEffect(() => {
    let live = true;
    setData(null);
    setError('');
    const url = admin
      ? '/admin/ai-studio/reviews'
      : '/ai-courses/review-notifications';
    api
      .get(url, { params: admin ? { skip, state } : { skip } })
      .then(({ data }) => {
        if (live) setData(data);
      })
      .catch(() => {
        if (live) setError('Unable to load review updates.');
      });
    return () => {
      live = false;
    };
  }, [admin, skip, state]);
  return (
    <section className="os-card oda-pub">
      <div className="os-header">
        <h2>{admin ? 'Administrator review queue' : 'Review notifications'}</h2>
        {admin && (
          <select
            aria-label="Filter reviews"
            value={state}
            onChange={(e) => {
              setSkip(0);
              setState(e.target.value);
            }}
          >
            {states.map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        )}
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : !data ? (
        <p>Loading reviews…</p>
      ) : (
        <>
          {!data.items.length && <p>No items in this view.</p>}
          {data.items.map((d) => (
            <Link
              className="oda-review-row"
              key={d.id}
              to={'/instructor/studio/' + d.id + '/outline'}
            >
              <div>
                <strong>{d.title}</strong>
                {d.owner_name && <small>{d.owner_name}</small>}
                {d.review_events?.[0]?.comment && (
                  <p>{d.review_events[0].comment}</p>
                )}
              </div>
              <span>
                {d.publication
                  ? d.publication.is_published
                    ? 'Published'
                    : 'Withdrawn'
                  : d.status === 'approved'
                    ? admin
                      ? 'Review for publication'
                      : 'Approved'
                    : d.status.replaceAll('_', ' ')}{' '}
                →
              </span>
            </Link>
          ))}
          {(skip > 0 ||
            data.total > 30 ||
            (!admin && data.items.length === 30)) && (
            <div className="os-actions">
              <button
                disabled={!skip}
                onClick={() => setSkip(Math.max(0, skip - 30))}
              >
                Previous
              </button>
              <button
                disabled={
                  admin ? skip + 30 >= data.total : data.items.length < 30
                }
                onClick={() => setSkip(skip + 30)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
