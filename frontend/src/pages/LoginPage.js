import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { PublicResend, safeDestination } from '../components/VerificationControls';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { toast } from 'sonner';
import { GraduationCap, Loader2, Eye, EyeOff } from 'lucide-react';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  // Destination requested before login
  const requested = location.state?.from || new URLSearchParams(location.search).get('next');
  const from = safeDestination(requested);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Authenticate user
      const user = await login(email, password);

      toast.success(
        `Welcome back, ${user.name || user.full_name || 'Student'}!`
      );

      // 1. Administrators go to Admin Dashboard
      if (user.role === 'admin') {
        navigate('/admin', { replace: true });
        return;
      }

      if (user.role === "instructor") {
        navigate(from.startsWith("/instructor") ? from : "/instructor", { replace: true });
        return;
      }

      // 2. Alumni returning from their welcome email
      if (from === '/alumni/dashboard') {
        navigate('/alumni/dashboard', { replace: true });
        return;
      }

      // 3. Other authenticated students
      navigate(from, { replace: true });

    } catch (error) {
      const data = error.response?.data;

      let message = 'Invalid email or password';

      if (Array.isArray(data?.detail)) {
        message = data.detail[0]?.msg || message;
      } else if (typeof data?.detail === 'string') {
        message = data.detail;
      }

      toast.error(message);

    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
            <GraduationCap className="w-7 h-7 text-primary-foreground" />
          </div>
          <span className="font-serif font-bold text-2xl text-secondary">Orbal LMS</span>
        </Link>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="font-serif text-2xl">Welcome Back</CardTitle>
            <CardDescription>Login to continue learning</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  required
                  data-testid="login-email-input"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
              
                  <Link
                    to="/forgot-password"
                    className="text-sm text-primary font-medium hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>
              
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    data-testid="login-password-input"
                  />
              
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
                      
              <Button 
                type="submit" 
                className="w-full rounded-full" 
                disabled={loading}
                data-testid="login-submit-btn"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  'Login'
                )}
              </Button>
            </form>
            <div className="mt-4">
              <PublicResend email={email} onEmail={setEmail} next={from} />
            </div>

            <div className="mt-6 text-center text-sm">
              <span className="text-muted-foreground">Don't have an account? </span>
              <Link to={`/register?next=${encodeURIComponent(from)}`} className="text-primary font-medium hover:underline">
                Register
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
