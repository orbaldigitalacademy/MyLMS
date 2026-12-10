import React, { useEffect, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { paymentsAPI } from '../services/api';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Loader2, CheckCircle, AlertCircle } from 'lucide-react';

export default function PaymentCallback() {
  const [params] = useSearchParams();
  const location = useLocation();
  const { isAuthenticated, loading } = useAuth();
  const reference = params.get('reference') || params.get('trxref');
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ status: 'checking' });

  useEffect(() => {
    if (loading || !isAuthenticated || !reference) return;
    let active = true;
    paymentsAPI.verify(reference).then(({ data }) => {
      if (active) setResult(data);
    }).catch(() => {
      if (active) setResult({ status: 'error' });
    });
    return () => { active = false; };
  }, [loading, isAuthenticated, reference, attempt]);

  const retry = () => {
    setResult({ status: 'checking' });
    setAttempt(n => n + 1);
  };

  const success = result.status === 'success';
  const checking = loading || (isAuthenticated && reference && result.status === 'checking');
  return (
    <main className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-lg">
        <CardContent className="p-8 text-center space-y-5">
          {checking ? <Loader2 className="mx-auto h-12 w-12 animate-spin text-primary" /> :
            success ? <CheckCircle className="mx-auto h-12 w-12 text-green-600" /> :
            <AlertCircle className="mx-auto h-12 w-12 text-amber-600" />}
          <h1 className="text-2xl font-bold">{checking ? 'Verifying payment…' : success ? 'Payment confirmed' : 'Payment verification'}</h1>
          {reference && <p className="text-xs break-all text-muted-foreground">Reference: {reference}</p>}
          {checking ? <p>Please keep this page open while we confirm your transaction.</p> :
            !reference ? <p>No transaction reference was supplied.</p> :
            !isAuthenticated ? <><p>Sign in to verify your payment.</p><Button asChild><Link to="/login" state={{ from: location.pathname + location.search }}>Sign in</Link></Button></> :
            success ? <><p>Your payment has been confirmed and course access granted.</p><Button asChild><Link to="/dashboard/courses">Go to My Courses</Link></Button></> :
            <><p>Payment has not been confirmed. If you have been debited, do not pay again. Check the transaction or contact support with your reference.</p><Button onClick={retry}>Check payment again</Button></>}
          {isAuthenticated && !checking && <div><Link className="text-primary underline text-sm" to="/dashboard/payments">View payment history</Link></div>}
        </CardContent>
      </Card>
    </main>
  );
}
