import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Lock, Mail, ShieldAlert } from 'lucide-react'
import { toast } from 'sonner'
import { loginUser } from './authSlice'
import { DEMO_ACCOUNTS, authService } from './authService'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PageMeta } from '@/components/common/CommonComponents'

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

export function LoginPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { loading, error } = useSelector((state) => state.auth)
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)

  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: location.state?.email || '', password: '' },
  })

  const redirectAfterLogin = (role) => {
    const from = location.state?.from?.pathname
    if (from) return from
    if (role === 'admin') return '/admin/dashboard'
    if (role === 'seller') return '/seller/dashboard'
    return '/'
  }

  const onSubmit = async (values) => {
    const action = await dispatch(loginUser(values))
    if (loginUser.fulfilled.match(action)) {
      if (action.payload?.otpRequired) {
        toast.info('Password verified. Enter the 6-digit OTP to finish signing in.')
        navigate('/verify-otp', {
          replace: true,
          state: {
            email: action.payload.email || values.email,
            purpose: 'login',
            cooldownSeconds: action.payload.cooldownSeconds || 60,
            startAtOtp: true,
          },
        })
        return
      }
      const role = action.payload.user.role
      toast.success(`Welcome back, ${action.payload.user.name}!`)
      navigate(redirectAfterLogin(role), { replace: true })
    } else {
      toast.error(action.payload || 'Unable to sign in')
    }
  }

  const handleVerifyUnverifiedEmail = async () => {
    const email = getValues('email')
    if (!email) {
      toast.error('Enter your email address first.')
      return
    }
    try {
      await authService.resendVerification({ email })
      toast.success('Verification code sent! Enter it below.')
      navigate('/verify-otp', {
        state: { email, purpose: 'email_verification', cooldownSeconds: 60, startAtOtp: true },
      })
    } catch (err) {
      toast.error(err?.message || 'Unable to send verification code')
    }
  }

  const handleDemoFill = async (email) => {
    setValue('email', email)
    setValue('password', 'Demo@1234')
    const action = await dispatch(loginUser({ email, password: 'Demo@1234' }))
    if (loginUser.fulfilled.match(action)) {
      toast.success(`Signed in as ${action.payload.user.name} (Mock Demo)`)
      navigate(redirectAfterLogin(action.payload.user.role), { replace: true })
    }
  }

  return (
    <div className="surface-card p-6 sm:p-8">
      <PageMeta title="Sign In" />
      <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">Welcome back</h2>
      <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
        Sign in to access your Bazaara account
      </p>

      {error && (
        <div className="mt-4 flex flex-col gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700">
          <div className="flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          {error.toLowerCase().includes('verify your email') && (
            <button
              type="button"
              onClick={handleVerifyUnverifiedEmail}
              className="w-fit font-semibold text-indigo-700 underline hover:text-indigo-900"
            >
              Send verification code & verify email now →
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
        <Input
          label="Email address"
          type="email"
          placeholder="you@example.in"
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Enter your password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.password?.message}
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          }
          {...register('password')}
        />

        <div className="flex items-center justify-between text-xs">
          <label className="flex cursor-pointer items-center gap-2 text-[var(--color-text-secondary)]">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-slate-300"
            />
            Remember preference
          </label>
          <Link to="/forgot-password" className="font-semibold text-[var(--color-primary)] hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" loading={loading} size="lg" className="w-full">
          Sign In
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-[var(--color-text-secondary)]">
        <Link to="/verify-otp" className="font-semibold text-[var(--color-primary)] hover:underline">
          Sign in with 6-digit OTP
        </Link>
        {' · '}
        New here?{' '}
        <Link to="/register" className="font-semibold text-[var(--color-primary)] hover:underline">
          Create account
        </Link>
      </p>

      {authService.isMockMode() && (
        <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-indigo-800">
            Quick Mock Demo Roles
          </p>
          <p className="mt-0.5 text-[11px] text-indigo-700">
            Local mock mode active — switch portals with one click (no real auth cookie).
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.role}
                type="button"
                onClick={() => handleDemoFill(acc.email)}
                className="rounded-lg border border-indigo-200 bg-white px-2.5 py-2 text-left transition hover:border-indigo-400 hover:bg-indigo-50"
              >
                <p className="text-xs font-bold text-indigo-900">{acc.label}</p>
                <p className="truncate text-[10px] text-slate-500">{acc.note}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
