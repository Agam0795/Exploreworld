import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAppDispatch, useAppSelector } from '@hooks/useAppDispatch'
import { setCredentials, setLoading, setError } from '@store/slices/authSlice'
import { Button } from '@components/ui/Button'
import { Input } from '@components/ui/FormFields'
import api from '@/lib/api'

const schema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Minimum 8 characters').regex(/[A-Z]/, 'Must contain an uppercase letter').regex(/[0-9]/, 'Must contain a number'),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] })

type FormData = z.infer<typeof schema>

export default function Register() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { loading, error } = useAppSelector(s => s.auth)

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    dispatch(setLoading(true))
    dispatch(setError(null))
    try {
      const res = await api.post('/auth/register', { name: data.name, email: data.email, password: data.password })
      const { user, token } = res.data.data
      localStorage.setItem('ew_token', token)
      localStorage.setItem('ew_user', JSON.stringify(user))
      dispatch(setCredentials({
        user: {
          _id: user.id ?? user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar,
          language: user.preferredLanguage || 'en',
          currency: user.preferredCurrency || 'INR',
          loyaltyPoints: 0,
          loyaltyTier: 'Bronze',
          travelerStats: { countriesVisited: 0, monumentsSeen: 0, totalTrips: 0, reviewsWritten: 0 },
          createdAt: user.createdAt || new Date().toISOString(),
        },
        accessToken: token,
      }))
      navigate('/dashboard')
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      dispatch(setError(msg || 'Registration failed. Please try again.'))
    } finally {
      dispatch(setLoading(false))
    }
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-8 space-y-6">
      <div>
        <h2 className="font-playfair text-2xl font-bold text-navy-900 dark:text-cream-200">Create your account</h2>
        <p className="text-navy-500 text-sm mt-1">Join millions of travelers worldwide</p>
      </div>

      {error && (
        <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-xl p-3 text-sm text-red-600 dark:text-red-400">{error}</div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Full Name" placeholder="Alex Johnson" error={errors.name?.message} {...register('name')} />
        <Input label="Email address" type="email" placeholder="you@example.com" error={errors.email?.message} {...register('email')} />
        <Input label="Password" type="password" placeholder="Min. 8 chars, 1 uppercase, 1 number" error={errors.password?.message} {...register('password')} />
        <Input label="Confirm Password" type="password" placeholder="••••••••" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
        <Button type="submit" variant="primary" fullWidth loading={loading}>Create Account</Button>
      </form>

      <p className="text-xs text-navy-400 text-center">By creating an account you agree to our <Link to="#" className="text-gold-400 hover:underline">Terms</Link> and <Link to="#" className="text-gold-400 hover:underline">Privacy Policy</Link></p>

      <p className="text-center text-sm text-navy-500">
        Already have an account?{' '}
        <Link to="/auth/login" className="text-gold-500 hover:text-gold-400 font-semibold transition-colors">Sign in</Link>
      </p>
    </motion.div>
  )
}
