import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Eye, EyeOff, Lock, Mail, User } from 'lucide-react'
import { toast } from 'sonner'
import { registerUser } from './authSlice'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { PageMeta } from '@/components/common/CommonComponents'
import { getPasswordStrength } from '@/utils/formatters'

const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must contain at least 2 characters')
      .max(50, 'Name cannot exceed 50 characters'),
    email: z.string().trim().email('Please provide a valid email'),
    password: z
      .string()
      .min(8, 'Password must contain at least 8 characters')
      .max(72, 'Password is too long'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
    terms: z.literal(true, {
      errorMap: () => ({ message: 'Please accept the Terms & Privacy Policy' }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export function RegisterPage() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { loading } = useSelector((state) => state.auth)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '', terms: false },
  })

  const passwordVal = useWatch({ control, name: 'password', defaultValue: '' })
  const strength = getPasswordStrength(passwordVal)

  const onSubmit = async (values) => {
    const action = await dispatch(
      registerUser({
        name: values.name,
        email: values.email,
        password: values.password,
      })
    )
    if (registerUser.fulfilled.match(action)) {
      toast.success('Account created! Please verify your email.')
      navigate('/verify-otp', {
        replace: true,
        state: {
          email: values.email.trim(),
          purpose: 'email_verification',
          cooldownSeconds: 60,
          startAtOtp: true,
        },
      })
    } else {
      toast.error(action.payload || 'Registration failed')
    }
  }

  return (
    <div className="surface-card p-6 sm:p-8">
      <PageMeta title="Create Account" />
      <h2 className="text-2xl font-bold text-[var(--color-text-primary)]">Create your account</h2>
      <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
        Customer accounts only — seller onboarding is handled separately.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-5 space-y-4">
        <Input
          label="Full name"
          placeholder="Aarav Sharma"
          leftIcon={<User className="h-4 w-4" />}
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Email address"
          type="email"
          placeholder="you@example.in"
          leftIcon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register('email')}
        />
        <div>
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Minimum 8 characters"
            leftIcon={<Lock className="h-4 w-4" />}
            error={errors.password?.message}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                className="text-[var(--color-text-muted)]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
            {...register('password')}
          />
          {passwordVal && (
            <div className="mt-2 space-y-1">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map((lvl) => (
                  <div
                    key={lvl}
                    className={`h-1 flex-1 rounded-full ${
                      strength.score >= lvl ? strength.color : 'bg-slate-200'
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] font-medium text-[var(--color-text-muted)]">
                Strength: {strength.label}
              </p>
            </div>
          )}
        </div>
        <Input
          label="Confirm password"
          type={showPassword ? 'text' : 'password'}
          placeholder="Re-enter your password"
          leftIcon={<Lock className="h-4 w-4" />}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <div>
          <label className="flex cursor-pointer items-start gap-2 text-xs text-[var(--color-text-secondary)]">
            <input type="checkbox" className="mt-0.5 rounded border-slate-300" {...register('terms')} />
            <span>I agree to the Bazaara Terms of Service and Privacy Policy.</span>
          </label>
          {errors.terms && (
            <p className="mt-1 text-xs font-medium text-[var(--color-danger)]">{errors.terms.message}</p>
          )}
        </div>

        <Button type="submit" loading={loading} size="lg" className="w-full">
          Create Account
        </Button>
      </form>

      <p className="mt-5 text-center text-sm text-[var(--color-text-secondary)]">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-[var(--color-primary)] hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  )
}
