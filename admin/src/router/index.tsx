import React, { Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import AppShell from '@/components/layout/AppShell';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import PageLoader from '@/components/common/PageLoader';
import LoginPage from '@/pages/Login/LoginPage';

// Lazy-loaded pages
const Dashboard      = React.lazy(() => import('@/pages/Dashboard/DashboardPage'));
const TouristTracking = React.lazy(() => import('@/pages/TouristTracking/TouristTrackingPage'));
const Destinations   = React.lazy(() => import('@/pages/Destinations/DestinationsPage'));
const Monuments      = React.lazy(() => import('@/pages/Monuments/MonumentsPage'));
const Hotels         = React.lazy(() => import('@/pages/Hotels/HotelsPage'));
const Transport      = React.lazy(() => import('@/pages/Transport/TransportPage'));
const Guides         = React.lazy(() => import('@/pages/Guides/GuidesPage'));
const Bookings       = React.lazy(() => import('@/pages/Bookings/BookingsPage'));
const Users          = React.lazy(() => import('@/pages/Users/UsersPage'));
const Reviews        = React.lazy(() => import('@/pages/Reviews/ReviewsPage'));
const Analytics      = React.lazy(() => import('@/pages/Analytics/AnalyticsPage'));
const AISuggestions  = React.lazy(() => import('@/pages/AISuggestions/AISuggestionsPage'));
const CMS            = React.lazy(() => import('@/pages/CMS/CMSPage'));
const Notifications  = React.lazy(() => import('@/pages/Notifications/NotificationsPage'));
const Settings       = React.lazy(() => import('@/pages/Settings/SettingsPage'));

function Lazy({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppShell />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: 'dashboard',    element: <Lazy><Dashboard /></Lazy> },
      { path: 'tracking',     element: <Lazy><TouristTracking /></Lazy> },
      { path: 'destinations', element: <Lazy><Destinations /></Lazy> },
      { path: 'monuments',    element: <Lazy><Monuments /></Lazy> },
      { path: 'hotels',       element: <Lazy><Hotels /></Lazy> },
      { path: 'transport',    element: <Lazy><Transport /></Lazy> },
      { path: 'guides',       element: <Lazy><Guides /></Lazy> },
      { path: 'bookings',     element: <Lazy><Bookings /></Lazy> },
      { path: 'users',        element: <Lazy><Users /></Lazy> },
      { path: 'reviews',      element: <Lazy><Reviews /></Lazy> },
      { path: 'analytics',    element: <Lazy><Analytics /></Lazy> },
      { path: 'ai-suggestions', element: <Lazy><AISuggestions /></Lazy> },
      { path: 'cms',          element: <Lazy><CMS /></Lazy> },
      { path: 'notifications', element: <Lazy><Notifications /></Lazy> },
      { path: 'settings',     element: <Lazy><Settings /></Lazy> },
      { path: '*',            element: <Navigate to="/dashboard" replace /> },
    ],
  },
]);
