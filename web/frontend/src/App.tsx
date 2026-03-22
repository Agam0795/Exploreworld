import { lazy, Suspense, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import MainLayout, { AuthLayout, DashboardLayout } from '@components/layout/MainLayout'
import { useAppSelector, useAppDispatch } from '@hooks/useAppDispatch'
import { Spinner } from '@components/ui/index'
import { fetchDestinations } from '@store/slices/destinationsSlice'
import { fetchHotels } from '@store/slices/hotelsSlice'
import { fetchGuides } from '@store/slices/guidesSlice'
import { fetchTransports } from '@store/slices/transportSlice'
import { fetchBookings } from '@store/slices/bookingsSlice'
import { fetchNotifications } from '@store/slices/uiSlice'
import { setItems, clearWishlist } from '@store/slices/wishlistSlice'

// Pages
const Home            = lazy(() => import('@pages/Home'))
const Destinations    = lazy(() => import('@pages/Destinations'))
const DestinationDetail = lazy(() => import('@pages/DestinationDetail'))
const Monuments       = lazy(() => import('@pages/Monuments'))
const MonumentDetail  = lazy(() => import('@pages/MonumentDetail'))
const Hotels          = lazy(() => import('@pages/Hotels'))
const HotelDetail     = lazy(() => import('@pages/HotelDetail'))
const Transport       = lazy(() => import('@pages/Transport'))
const Guides          = lazy(() => import('@pages/Guides'))
const GuideDetail     = lazy(() => import('@pages/GuideDetail'))
const Packages        = lazy(() => import('@pages/Packages'))
const PackageDetail   = lazy(() => import('@pages/PackageDetail'))
const ItineraryPlanner = lazy(() => import('@pages/ItineraryPlanner'))
const Community       = lazy(() => import('@pages/Community'))
const SelectionCheckout = lazy(() => import('@pages/SelectionCheckout'))
const Login           = lazy(() => import('@pages/auth/Login'))
const Register        = lazy(() => import('@pages/auth/Register'))
const Dashboard       = lazy(() => import('@pages/dashboard/Dashboard'))
const MyBookings      = lazy(() => import('@pages/dashboard/MyBookings'))
const Wishlist        = lazy(() => import('@pages/dashboard/Wishlist'))
const MyItineraries   = lazy(() => import('@pages/dashboard/MyItineraries'))
const Journal         = lazy(() => import('@pages/dashboard/Journal'))
const MyReviews       = lazy(() => import('@pages/dashboard/MyReviews'))
const Settings        = lazy(() => import('@pages/dashboard/Settings'))
const VisaChecker     = lazy(() => import('@pages/VisaChecker'))
const PackingList     = lazy(() => import('@pages/PackingList'))
const CurrencyConverter = lazy(() => import('@pages/CurrencyConverter'))
const NotFound        = lazy(() => import('@pages/NotFound'))

function Loader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream-50 dark:bg-navy-950">
      <div className="text-center space-y-4">
        <Spinner size="lg" />
        <p className="text-navy-400 text-sm animate-pulse">Loading...</p>
      </div>
    </div>
  )
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAppSelector(s => s.auth)
  return isAuthenticated ? <>{children}</> : <Navigate to="/auth/login" replace />
}

export default function App() {
  const dispatch = useAppDispatch()
  const { isAuthenticated, user } = useAppSelector(s => s.auth)

  // Load catalog data from backend on startup (falls back to static if DB empty)
  useEffect(() => {
    dispatch(fetchDestinations())
    dispatch(fetchHotels())
    dispatch(fetchGuides())
    dispatch(fetchTransports())
  }, [dispatch])

  // Load user-specific data when authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      dispatch(fetchBookings())
      dispatch(fetchNotifications())
      const savedWishlist = localStorage.getItem(`ew_wishlist_${user._id}`)
      if (savedWishlist) dispatch(setItems(JSON.parse(savedWishlist)))
    } else {
      dispatch(clearWishlist())
    }
  }, [isAuthenticated, user, dispatch])

  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        {/* Public routes */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/destinations/:slug" element={<DestinationDetail />} />
          <Route path="/monuments" element={<Monuments />} />
          <Route path="/monuments/:id" element={<MonumentDetail />} />
          <Route path="/hotels" element={<Hotels />} />
          <Route path="/hotels/:id" element={<HotelDetail />} />
          <Route path="/transport" element={<Transport />} />
          <Route path="/guides" element={<Guides />} />
          <Route path="/guides/:id" element={<GuideDetail />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/packages/:id" element={<PackageDetail />} />
          <Route path="/itinerary" element={<ItineraryPlanner />} />
          <Route path="/community" element={<Community />} />
          <Route path="/book/selection" element={<SelectionCheckout />} />
          <Route path="/visa" element={<VisaChecker />} />
          <Route path="/tools/packing" element={<PackingList />} />
          <Route path="/tools/currency" element={<CurrencyConverter />} />
          <Route path="/wishlist" element={<Wishlist />} />
        </Route>

        {/* Auth routes */}
        <Route element={<AuthLayout />}>
          <Route path="/auth/login" element={<Login />} />
          <Route path="/auth/register" element={<Register />} />
        </Route>

        {/* Protected dashboard routes */}
        <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/dashboard/bookings" element={<MyBookings />} />
          <Route path="/dashboard/wishlist" element={<Wishlist />} />
          <Route path="/dashboard/itineraries" element={<MyItineraries />} />
          <Route path="/dashboard/journal" element={<Journal />} />
          <Route path="/dashboard/reviews" element={<MyReviews />} />
          <Route path="/dashboard/settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
