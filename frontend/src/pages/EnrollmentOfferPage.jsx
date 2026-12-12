import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const format = (amount, currency) => new Intl.NumberFormat('en-NG', {style:'currency',currency}).format(Number(amount));
const message = e => typeof e.response?.data?.detail === 'string' ? e.response.data.detail : 'Unable to load the offer. Please try again.';
export default function EnrollmentOfferPage() {
  const { offerId } = useParams();
  const { user, loading, logout } = useAuth();
  const [offer,setOffer] = useState(null);
  const [error,setError] = useState('');
  const [busy,setBusy] = useState(false);
  const [refresh,setRefresh] = useState(0);
  const path = `/offers/${encodeURIComponent(offerId)}`;
  useEffect(() => {
    let active = true;
    setOffer(null); setError('');
    if (!user || loading) return;
    api.get(`/enrollment-offers/${encodeURIComponent(offerId)}`).then(r=>{if(active)setOffer(r.data);}).catch(e=>{if(active)setError(message(e));});
    return ()=>{active=false;};
  },[offerId,user,loading,refresh]);
  const accept = async () => {
    setBusy(true); setError('');
    try { const r = await api.post(`/enrollment-offers/${encodeURIComponent(offerId)}/accept`); setOffer(r.data); }
    catch(e){setError(message(e));} finally{setBusy(false);}
  };
  return <main className="min-h-screen bg-background p-6"><section className="mx-auto max-w-2xl space-y-5 rounded-xl border bg-card p-6 md:p-10">
    <Link to="/" className="font-bold text-primary">Orbal Digital Academy</Link>
    <h1 className="text-2xl font-bold">Personalized Enrollment Offer</h1>
    {loading ? <p>Checking your account…</p> : !user ? <><p>Sign in or register using the same email address that received this offer.</p><div className="flex flex-wrap gap-4"><Link className="rounded bg-primary px-4 py-2 text-primary-foreground" to={`/login?next=${encodeURIComponent(path)}`} state={{from:path}}>Sign in</Link><Link className="rounded border px-4 py-2" to={`/register?next=${encodeURIComponent(path)}`}>Create account</Link></div></> : <>
      <p className="text-sm">Signed in as {user.email} · <button className="underline" onClick={logout}>Switch account</button></p>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {!offer && !error && <p>Loading offer…</p>}
      {offer && <><h2 className="text-xl font-semibold">{offer.course_title}</h2><dl className="space-y-2 rounded border p-4"><div>Original fee: {format(offer.original_price,offer.currency)}</div><div>Scholarship: {offer.discount_percent}%</div><div className="text-xl font-bold">Final fee: {format(offer.final_price,offer.currency)}</div><div>Expires: {new Date(offer.expires_at).toLocaleString()}</div><div>Status: {offer.status}</div></dl>
        {offer.status === 'pending' && <button disabled={busy} onClick={accept} className="rounded bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50">{busy?'Accepting…':'Accept offer'}</button>}
        {offer.status === 'accepted' && <p className="font-medium text-green-700">Offer accepted. Admissions will provide the next steps.</p>}
        <p className="text-sm text-muted-foreground">Acceptance is not payment or enrollment. Discounted online checkout is not yet available. Do not pay the standard course fee expecting this discount to apply.</p></>}
      <button onClick={()=>setRefresh(x=>x+1)} disabled={busy} className="underline text-sm">Refresh offer</button>
    </>}
  </section></main>;
}
