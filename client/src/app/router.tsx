import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { Loader } from "../components/ui/loader";
import { AuthGate } from "../features/auth/auth-gate";
import { LoginPage } from "../features/auth/login-page";
import { AppLayout } from "../layouts/app-layout";
import { SignupPage } from "../features/auth/signup-page";

const DashboardPage = lazy(() => import("../features/dashboard/dashboard-page"));
const FlashcardsPage = lazy(() => import("../features/flashcards/flashcards-page"));
const GeneratePage = lazy(() => import("../features/generator/generate-page"));
const ProgressPage = lazy(() => import("../features/progress/progress-page"));
const ProfilePage = lazy(() => import("../features/profile/profile-page"));
const QuizPage = lazy(() => import("../features/quiz/quiz-page"));
const SettingsPage = lazy(() => import("../features/settings/settings-page"));
const StudyPage = lazy(() => import("../features/study/study-page"));
const TutorPage = lazy(() => import("../features/tutor/tutor-page"));

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <Loader label="Loading page" />
    </div>
  );
}

function withSuspense(component: ReactNode) {
  return <Suspense fallback={<PageLoader />}>{component}</Suspense>;
}

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/signup", element: <SignupPage /> },
  {
    element: <AuthGate />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: "/", element: <Navigate replace to="/dashboard" /> },
          { path: "/dashboard", element: withSuspense(<DashboardPage />) },
          { path: "/generate", element: withSuspense(<GeneratePage />) },
          { path: "/flashcards", element: withSuspense(<FlashcardsPage />) },
          { path: "/study", element: withSuspense(<StudyPage />) },
          { path: "/tutor", element: withSuspense(<TutorPage />) },
          { path: "/quiz", element: withSuspense(<QuizPage />) },
          { path: "/progress", element: withSuspense(<ProgressPage />) },
          { path: "/profile", element: withSuspense(<ProfilePage />) },
          { path: "/settings", element: withSuspense(<SettingsPage />) },
        ],
      },
    ],
  },
]);
