import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CheckCircle2, KeyRound, Mail, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { authService } from './authService'
import { verifyOtpLogin } from './authSlice'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PageMeta } from '@/components/common/CommonComponents'
import { getPasswordStrength } from '@/utils/formatters'

const forgotSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
})

export function ForgotPasswordPage() {
  const [done, setDone] = useState(false)
  const [loading, setLoading] = useState(false)
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(forgotSchema),
  })

  const onSubmit = async (values) => {
    setLoading(true)
    try {
      await authService.forgotPassword(values)
      setDone(true)
    } catch (err) {
      toast.error(err?.message || 'Request failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="surface-card p-6 sm:p-8">
      <PageMeta title="Forgot Password" />
      <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">Forgot password?</h2>
      <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
        Enter your registered email and we will send a password reset link.
      </p>

      {done ? (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          If an account with that email exists, password reset instructions have been sent.
          <div className="mt-4">
            <Link to="/reset-password?token=mock-reset-123" className="text-xs font-semibold text-indigo-700 underline">
              Preview reset password link
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <Input
            label="Email address"
            type="email"
            placeholder="you@example.in"
            leftIcon={<Mail className="h-4 w-4" />}
            error={errors.email?.message}
            {...register('email')}
          />
          <Button type="submit" loading={loading} size="lg" className="w-full">
            Send Reset Link
          </Button>
        </form>
      )}

      <p className="mt-5 text-center text-sm">
        <Link to="/login" className="font-semibold text-[var(--color-primary)] hover:underline">
          Back to Sign In
        </Link>
      </p>
    </div>
  )
}

const resetSchema = z
  .object({
    newPassword: z.string().min(8, 'Minimum 8 characters').max(72),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const token = params.get('token') || ''
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const { register, handleSubmit, control, formState: { errors } } = useForm({
    resolver: zodResolver(resetSchema),
  })
  const newPasswordVal = useWatch({ control, name: 'newPassword', defaultValue: '' })
  const strength = getPasswordStrength(newPasswordVal)

  const onSubmit = async (values) => {
    setLoading(true)
    try {
      await authService.resetPassword({ token, newPassword: values.newPassword })
      setSuccess(true)
      toast.success('Password updated')
    } catch (err) {
      toast.error(err?.message || 'Reset failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="surface-card p-6 sm:p-8">
      <PageMeta title="Reset Password" />
      <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">Reset password</h2>
      {!token ? (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Missing reset token in URL. Request a new link from Forgot Password.
        </div>
      ) : success ? (
        <div className="mt-5 space-y-4 text-center">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
          <p className="text-sm text-[var(--color-text-secondary)]">
            Password reset successfully. Please sign in with your new password.
          </p>
          <Button onClick={() => navigate('/login')} className="w-full">
            Go to Sign In
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
          <Input
            label="New password"
            type="password"
            leftIcon={<KeyRound className="h-4 w-4" />}
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />
          {newPasswordVal && (
            <p className="text-xs text-[var(--color-text-muted)]">Strength: {strength.label}</p>
          )}
          <Input
            label="Confirm new password"
            type="password"
            leftIcon={<KeyRound className="h-4 w-4" />}
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <Button type="submit" loading={loading} size="lg" className="w-full">
            Update Password
          </Button>
        </form>
      )}
    </div>
  )
}

export function VerifyEmailPage() {
  const [params] = useSearchParams()
  const token = params.get('token') || ''
  const [status, setStatus] = useState(token ? 'verifying' : 'error') // verifying | success | error
  const [message, setMessage] = useState(
    token ? 'Verifying your email address...' : 'Verification token missing from the link.'
  )

  useEffect(() => {
    if (!token) return
    let active = true
    authService
      .verifyEmail({ token })
      .then((res) => {
        if (!active) return
        setStatus('success')
        setMessage(res.message)
      })
      .catch((err) => {
        if (!active) return
        setStatus('error')
        setMessage(err?.message || 'Verification link is invalid or expired.')
      })
    return () => {
      active = false
    }
  }, [token])

  return (
    <div className="surface-card p-8 text-center">
      <PageMeta title="Verify Email" />
      {status === 'verifying' && <p className="text-sm text-[var(--color-text-secondary)]">{message}</p>}
      {status === 'success' && (
        <>
          <CheckCircle2 className="mx-auto mb-3 h-11 w-11 text-emerald-600" />
          <h2 className="text-xl font-bold">Email Verified</h2>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">{message}</p>
          <Link to="/login" className="mt-5 inline-flex h-10 items-center rounded-lg bg-[var(--color-primary)] px-5 text-sm font-semibold text-white">
            Sign In
          </Link>
        </>
      )}
      {status === 'error' && (
        <>
          <XCircle className="mx-auto mb-3 h-11 w-11 text-red-500" />
          <h2 className="text-xl font-bold">Verification Failed</h2>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">{message}</p>
          <Button className="mt-5" onClick={() => toast.info('Verification resend requires live email backend')}>
            Resend Verification Link
          </Button>
        </>
      )}
    </div>
  )
}

export function VerifyOtpPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const navState = location.state || {}
  const purpose = navState.purpose || 'login'
  const isEmailVerify = purpose === 'email_verification'

  const [step, setStep] = useState(navState.startAtOtp && navState.email ? 'otp' : 'email')
  const [email, setEmail] = useState(navState.email || '')
  const [digits, setDigits] = useState(['', '', '', '', '', ''])
  const [seconds, setSeconds] = useState(navState.startAtOtp ? navState.cooldownSeconds || 60 : 0)
  const [loading, setLoading] = useState(false)
  const refs = useRef([])

  useEffect(() => {
    if (seconds <= 0) return
    const timer = window.setInterval(() => setSeconds((s) => s - 1), 1000)
    return () => window.clearInterval(timer)
  }, [seconds])

  const sendOtp = async (e) => {
    e?.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      toast.error('Please enter a valid email address')
      return
    }
    setLoading(true)
    try {
      const res = isEmailVerify
        ? await authService.resendVerification({ email: email.trim() })
        : await authService.requestOtp({ email: email.trim(), purpose })
      setStep('otp')
      setSeconds(res.data?.cooldownSeconds || 60)
      setDigits(['', '', '', '', '', ''])
      toast.success(res.message || '6-digit code sent')
    } catch (err) {
      toast.error(err?.message || 'Unable to send code')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (idx, value) => {
    const clean = value.replace(/\D/g, '').slice(-1)
    const next = [...digits]
    next[idx] = clean
    setDigits(next)
    if (clean && idx < 5) refs.current[idx + 1]?.focus()
  }

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      refs.current[idx - 1]?.focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const next = [...digits]
    pasted.split('').forEach((ch, i) => {
      next[i] = ch
    })
    setDigits(next)
    refs.current[Math.min(5, pasted.length)]?.focus()
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    const otp = digits.join('')
    if (otp.length !== 6) {
      toast.error('Please enter the 6-digit code')
      return
    }
    setLoading(true)

    if (isEmailVerify) {
      try {
        await authService.verifyOtp({ email: email.trim(), otp, purpose: 'email_verification' })
        toast.success('Email verified! You can now sign in with OTP verification.')
        navigate('/login', { replace: true, state: { email: email.trim() } })
      } catch (err) {
        toast.error(err?.message || 'Invalid or expired verification code')
      } finally {
        setLoading(false)
      }
      return
    }

    const action = await dispatch(verifyOtpLogin({ email: email.trim(), otp, purpose: 'login' }))
    setLoading(false)

    if (verifyOtpLogin.fulfilled.match(action)) {
      const role = action.payload?.user?.role
      toast.success(`Signed in as ${action.payload?.user?.name}`)
      if (role === 'admin') navigate('/admin/dashboard', { replace: true })
      else if (role === 'seller') navigate('/seller/dashboard', { replace: true })
      else navigate('/', { replace: true })
    } else {
      toast.error(action.payload || 'Invalid or expired OTP')
    }
  }

  return (
    <div className="surface-card p-6 sm:p-8 text-center">
      <PageMeta title={isEmailVerify ? 'Verify Your Email' : 'OTP Sign In'} />
      <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">
        {isEmailVerify
          ? 'Verify your email'
          : step === 'email'
          ? 'Sign in with OTP'
          : 'Enter login OTP'}
      </h2>
      <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
        {step === 'email'
          ? 'We will send a single-use 6-digit verification code to your email address.'
          : authService.isMockMode()
          ? 'Mock mode active — use code 123456.'
          : isEmailVerify
          ? `We sent a verification link and 6-digit code to ${email}. Please check your inbox and spam folder.`
          : `Enter the 6-digit login OTP sent to ${email}. Please check your inbox and spam folder.`}
      </p>

      {step === 'email' ? (
        <form onSubmit={sendOtp} className="mt-6 space-y-4 text-left">
          <Input
            label="Email address"
            type="email"
            placeholder="aarav.sharma@example.in"
            leftIcon={<Mail className="h-4 w-4" />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button type="submit" loading={loading} size="lg" className="w-full">
            Send 6-Digit OTP
          </Button>
          <p className="text-center text-sm">
            <Link to="/login" className="font-semibold text-[var(--color-primary)] hover:underline">
              Back to Sign In
            </Link>
          </p>
        </form>
      ) : (
        <>
          <form onSubmit={handleVerify} className="mt-6 space-y-5">
            <div className="flex justify-center gap-2" onPaste={handlePaste}>
              {digits.map((d, idx) => (
                <input
                  key={idx}
                  ref={(el) => (refs.current[idx] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  aria-label={`OTP digit ${idx + 1}`}
                  value={d}
                  onChange={(e) => handleChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  className="h-12 w-11 rounded-lg border border-[var(--color-border-strong)] text-center text-lg font-bold focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              ))}
            </div>
            <Button type="submit" loading={loading} size="lg" className="w-full">
              {isEmailVerify ? 'Verify Email & Continue to Login' : 'Verify OTP & Sign In'}
            </Button>
          </form>
          <div className="mt-4 flex items-center justify-between text-xs text-[var(--color-text-muted)]">
            <button
              type="button"
              onClick={() => setStep('email')}
              className="font-medium hover:text-[var(--color-text-primary)]"
            >
              Change email
            </button>
            {seconds > 0 ? (
              <span>Resend in {seconds}s</span>
            ) : (
              <button
                type="button"
                disabled={loading}
                onClick={sendOtp}
                className="font-semibold text-[var(--color-primary)] hover:underline"
              >
                Resend Code
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
