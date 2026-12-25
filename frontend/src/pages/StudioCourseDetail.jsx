import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { Button } from '../components/ui/button';
import { StudentListing } from '../components/StudioLearning';
import { useAuth } from '../context/AuthContext';
import { useLocalCurrency } from '../context/CurrencyContext';
import { formatLocalPrice } from '../lib/currency';
import api from '../services/api';

export default function StudioCourseDetail({ course, lessons, hasAccess }) {
  const { user, isAuthenticated } = useAuth();
  const { fx } = useLocalCurrency();
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const navigate = useNavigate();
  const learn = '/dashboard/learn/' + course.id;
  async function enrol() {
    if (!isAuthenticated)
      return navigate('/login', { state: { from: '/courses/' + course.id } });
    if (hasAccess) return navigate(learn);
    if (course.price > 0) return navigate('/payment/' + course.id);
    setBusy(true);
    setError('');
    try {
      await api.post('/enrollments/free', { course_id: course.id });
      navigate(learn);
    } catch {
      setError(
        'We couldn’t confirm your enrolment. Check My Courses or try again.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="max-w-5xl mx-auto px-4 pt-6 pb-16">
        <Link className="text-sm text-slate-700 font-medium inline-block mb-4" to="/courses">
          ← All courses
        </Link>
        <StudentListing course={course} lessons={lessons}>
          {course.price > 0 &&
            fx &&
            fx.userCurrency &&
            fx.userCurrency !== 'NGN' && (
              <span>{formatLocalPrice(course.price, fx)}</span>
            )}
          {['admin', 'instructor'].includes(user?.role) ? (
            <span>
              {course.is_published ? 'Student catalogue view' : 'Withdrawn'}
            </span>
          ) : hasAccess || course.is_published ? (
            <Button disabled={busy} onClick={enrol}>
              {busy
                ? 'Enrolling…'
                : hasAccess
                  ? 'Continue learning'
                  : course.price
                    ? 'Proceed to payment'
                    : 'Enrol for free'}
            </Button>
          ) : (
            <span>Enrolment closed</span>
          )}
          {error && (
            <p role="alert" className="w-full text-red-800">
              {error}
            </p>
          )}
        </StudentListing>
      </main>
      <Footer />
    </div>
  );
}
