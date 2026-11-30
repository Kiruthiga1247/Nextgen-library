import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { BookOpen, Eye, EyeOff, User, Mail, Lock, BadgeCheck, Sparkles, ShieldCheck } from 'lucide-react';
import { FormField, Input } from '../components/ui/FormField';
import { authService } from '../services/authService';
import { registerSchema, type RegisterFormData } from '../schemas';
import toast from 'react-hot-toast';

export function RegisterPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data: RegisterFormData) => {
    setLoading(true);
    try {
      await authService.register({
        displayName: data.displayName,
        email: data.email,
        studentId: data.studentId,
        password: data.password,
      });
      toast.success('Account created! Welcome to NEXTGEN LIBRARY.');
      navigate('/dashboard');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('email-already-in-use')) {
        toast.error('An account with this email already exists.');
      } else if (msg.includes('weak-password')) {
        toast.error('Password is too weak. Use at least 6 characters.');
      } else {
        toast.error('Registration failed. Please try again.');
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
              'radial-gradient(circle at 20% 25%, #4657E8 0%, transparent 45%), radial-gradient(circle at 80% 75%, #26C6DA 0%, transparent 40%)',
          }}
        />
        <div className="relative">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/15 rounded-full px-3.5 py-1 text-xs font-semibold text-[#26C6DA] mb-6">
            <Sparkles size={13} />
            STUDENT MEMBERSHIP
          </div>
          <h2 className="font-display text-4xl font-bold leading-tight mb-4">
            Start exploring smarter today.
          </h2>
          <p className="text-indigo-200 max-w-md leading-relaxed">
            Create your free student profile to reserve unavailable books, track loans, and share reviews across the campus library.
          </p>
        </div>

        <div className="relative bg-white/10 border border-white/15 rounded-2xl p-5 max-w-md">
          <div className="flex items-center gap-3 mb-2">
            <ShieldCheck size={20} className="text-[#18B77A]" />
            <p className="font-semibold text-sm">Verified Role Protection</p>
          </div>
          <p className="text-xs text-indigo-200 leading-relaxed">
            Self-registered accounts are provisioned with student access. Librarian privileges are assigned by campus administrators.
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex items-center justify-center px-4 py-10 bg-[#F7F8FC]">
        <div className="w-full max-w-md">
          <div className="text-center mb-7">
            <div className="w-12 h-12 bg-gradient-to-br from-[#4657E8] to-[#26C6DA] rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-glow">
              <BookOpen size={22} className="text-white" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#171A2E]">Create your account</h1>
            <p className="text-[#72758C] text-sm mt-1">Join the NEXTGEN LIBRARY community</p>
          </div>

          <div className="card p-6 sm:p-8">
            <form id="register-form" onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <FormField label="Full Name" error={errors.displayName?.message} required id="reg-name">
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#72758C]" />
                  <Input
                    id="reg-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Your full name"
                    className="pl-10"
                    error={!!errors.displayName}
                    {...register('displayName')}
                  />
                </div>
              </FormField>

              <FormField label="Student ID" error={errors.studentId?.message} id="reg-student-id" hint="Optional but recommended">
                <div className="relative">
                  <BadgeCheck size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#72758C]" />
                  <Input
                    id="reg-student-id"
                    type="text"
                    placeholder="e.g. STU-12345"
                    className="pl-10"
                    error={!!errors.studentId}
                    {...register('studentId')}
                  />
                </div>
              </FormField>

              <FormField label="Email address" error={errors.email?.message} required id="reg-email">
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#72758C]" />
                  <Input
                    id="reg-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@college.edu"
                    className="pl-10"
                    error={!!errors.email}
                    {...register('email')}
                  />
                </div>
              </FormField>

              <FormField label="Password" error={errors.password?.message} required id="reg-password">
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#72758C]" />
                  <Input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Min 6 characters"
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

              <FormField label="Confirm Password" error={errors.confirmPassword?.message} required id="reg-confirm-password">
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#72758C]" />
                  <Input
                    id="reg-confirm-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="Repeat password"
                    className="pl-10"
                    error={!!errors.confirmPassword}
                    {...register('confirmPassword')}
                  />
                </div>
              </FormField>

              <button
                type="submit"
                id="register-submit-btn"
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? 'Creating account…' : 'Create Account'}
              </button>
            </form>
          </div>

          <p className="text-center text-sm text-[#72758C] mt-5">
            Already have an account?{' '}
            <Link to="/login" className="text-[#4657E8] hover:underline font-semibold">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
