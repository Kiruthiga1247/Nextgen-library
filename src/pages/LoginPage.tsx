import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BookOpen, Eye, EyeOff, Mail, Lock, MapPin, Sparkles } from 'lucide-react';
import { FormField, Input } from '../components/ui/FormField';
import { authService } from '../services/authService';
import { isFirebaseConfigured } from '../lib/firebase';
import { loginSchema, type LoginFormData } from '../schemas';
import toast from 'react-hot-toast';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: Location })?.from?.pathname ?? '/dashboard';
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginFormData) => {
    setLoading(true);
    try {
      await authService.login(data.email, data.password);
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      if (msg.includes('invalid-credential') || msg.includes('wrong-password') || msg.includes('user-not-found')) {
        toast.error('Invalid email or password');
      } else if (msg.includes('too-many-requests')) {
        toast.error('Too many failed attempts. Try again later.');
      } else {
        toast.error('Login failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex flex-col justify-between bg-[#171B4D] text-white p-12 relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-30 pointer-events-none"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, #4657E8 0%, transparent 45%), radial-gradient(circle at 80% 80%, #26C6DA 0%, transparent 40%)',
          }}
        />
        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-3.5 py-1 text-xs font-semibold text-[#26C6DA] mb-6">
            <Sparkles size={13} />
            NEXTGEN LIBRARY
          </div>
          <h2 className="font-display text-4xl font-bold leading-tight mb-4">
            Your campus knowledge hub awaits.
          </h2>
          <p className="text-indigo-200 max-w-md leading-relaxed">
            Sign in to reserve books, track due dates, post reviews, and locate physical copies across every campus rack.
          </p>
        </div>

        <div className="relative grid grid-cols-2 gap-4">
          <div className="bg-white/10 border border-white/15 rounded-2xl p-4">
            <BookOpen size={20} className="text-[#26C6DA] mb-2" />
            <p className="font-semibold text-sm">Instant Catalogue</p>
            <p className="text-xs text-indigo-200">Live copy availability</p>
          </div>
          <div className="bg-white/10 border border-white/15 rounded-2xl p-4">
            <MapPin size={20} className="text-[#FFB547] mb-2" />
            <p className="font-semibold text-sm">Rack Precision</p>
            <p className="text-xs text-indigo-200">Exact shelf coordinates</p>
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex items-center justify-center px-4 py-12 bg-[#F7F8FC]">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-12 h-12 bg-gradient-to-br from-[#4657E8] to-[#26C6DA] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-glow">
              <BookOpen size={22} className="text-white" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#171A2E]">Welcome back</h1>
            <p className="text-[#72758C] text-sm mt-1">Sign in to your NEXTGEN LIBRARY account</p>
          </div>

          <div className="card p-6 sm:p-8">
            <form id="login-form" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <FormField label="Email address" error={errors.email?.message} required id="login-email">
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#72758C]" />
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@college.edu"
                    className="pl-10"
                    error={!!errors.email}
                    {...register('email')}
                  />
                </div>
              </FormField>

              <FormField label="Password" error={errors.password?.message} required id="login-password">
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#72758C]" />
                  <Input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    className="pl-10 pr-10"
                    error={!!errors.password}
                    {...register('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#72758C] hover:text-[#171A2E]"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </FormField>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-[#72758C] cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="rounded border-slate-300 text-[#4657E8] focus:ring-[#4657E8]"
                  />
                  Remember me
                </label>
              </div>

              <button
                type="submit"
                id="login-submit-btn"
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? 'Signing in…' : 'Sign In'}
              </button>
            </form>

            {!isFirebaseConfigured && (
              <div className="mt-6 pt-5 border-t border-slate-100 space-y-2.5">
                <p className="text-xs text-[#72758C] text-center font-medium">
                  Local Demo Mode active (no Firebase configured)
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onSubmit({ email: 'student@college.edu', password: 'student123' })}
                    disabled={loading}
                    className="btn-outline btn-sm"
                  >
                    Demo Student
                  </button>
                  <button
                    type="button"
                    onClick={() => onSubmit({ email: 'admin@college.edu', password: 'admin123' })}
                    disabled={loading}
                    className="btn-secondary btn-sm"
                  >
                    Demo Librarian
                  </button>
                </div>
              </div>
            )}
          </div>

          <p className="text-center text-sm text-[#72758C] mt-5">
            Don't have an account?{' '}
            <Link to="/register" className="text-[#4657E8] hover:underline font-semibold">
              Create one free
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
