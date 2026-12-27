import { createBrowserRouter, Navigate } from "react-router-dom";
import { GuestRoute, ProtectedRoute } from "./ProtectedRoutes";
import PublicLayout from "@/components/layouts/PublicLayout";
import AuthLayout from "@/components/layouts/AuthLayout";
import DashboardLayout from "@/components/layouts/DashboardLayout";
import SignIn from "@/pages/auth/SignIn";
import RegisterCompany from "@/pages/auth/RegisterCompany";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import ResetPassword from "@/pages/auth/ResetPassword";
import Success from "@/pages/auth/Success";
import Home from "@/pages/landing/Home";
import Help from "@/pages/landing/Help";
import Pricing from "@/pages/landing/Pricing";
import Security from "@/pages/landing/Security";
import Features from "@/pages/landing/Features";
import About from "@/pages/landing/About";
import Contact from "@/pages/landing/Contact";
import Overview from "@/pages/dashboard/admin/Overview";
import OfficeRoute, { GuestOfficeRoute, OfficeLayoutRoute } from "@/routes/OfficeRoute";
import AccessLinkPage from "@/pages/links/AccessLinkPage";
import Messages from "@/pages/dashboard/Messages";
import AdminAttendancePage from "@/pages/dashboard/admin/AdminAttendancePage";
import MentorStudentsAttendancePage from "@/pages/dashboard/mentor/MentorStudentsAttendancePage";
import StudentAttendancePage from "@/pages/dashboard/student/StudentAttendancePage";
import AdminSchedulesPage from "@/pages/dashboard/admin/AdminSchedulesPage";
import StudentSchedulesPage from "@/pages/dashboard/student/StudentSchedulesPage";
import AdminReportsPage from "@/pages/dashboard/admin/AdminReportsPage";
import AdminMembersPage from "@/pages/dashboard/admin/AdminMembersPage";
import AdminTeamsPage from "@/pages/dashboard/admin/AdminTeamsPage";
import AdminStudentsPage from "@/pages/dashboard/admin/AdminStudentsPage";
import AdminWorkspacesPage from "@/pages/dashboard/admin/AdminWorkspacesPage";
import AdminRoomsPage from "@/pages/dashboard/admin/AdminRoomsPage";
import RecordingsModuleView from "@/pages/dashboard/RecordingsModuleView";
import AdminAccessLinksPage from "@/pages/dashboard/admin/AdminAccessLinksPage";
import AdminAuditLogPage from "@/pages/dashboard/admin/AdminAuditLogPage";
import AdminPlanBillingPage from "@/pages/dashboard/admin/AdminPlanBillingPage";
import PreferencesModuleView from "@/pages/dashboard/PreferencesModuleView";
import PlatformRequestsPage from "@/pages/platform/PlatformRequestsPage";
import PlatformContactMessagesPage from "@/pages/platform/PlatformContactMessagesPage";
import MentorHome from "@/pages/dashboard/mentor/Home";
import StudentHome from "@/pages/dashboard/student/Home";
import MySessions from "@/pages/dashboard/mentor/MySessions";
import MentorAttendancePage from "@/pages/dashboard/mentor/MentorAttendancePage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <PublicLayout />,
    children: [
      { index: true, element: <Home /> },
      { path: "features", element: <Features /> },
      { path: "about", element: <About /> },
      { path: "pricing", element: <Pricing /> },
      {
        path: "security",
        element: <Security />,
        children: [{ path: "contact", element: <Contact /> }],
      },
      { path: "help", element: <Help /> },
    ],
  },
  {
    path: "/auth",
    element: (
      <GuestRoute>
        <AuthLayout />
      </GuestRoute>
    ),
    children: [
      { index: true, element: <Navigate to="signin" replace /> },
      { path: "signin", element: <SignIn /> },
      { path: "register-company", element: <RegisterCompany /> },
      { path: "forgot-password", element: <ForgotPassword /> },
      { path: "reset-password", element: <ResetPassword /> },
      { path: "success", element: <Success /> },
    ],
  },

  {
    element: <AuthLayout />,
    children: [{ path: "/l/:token", element: <AccessLinkPage /> }],
  },
  { path: "/guest", element: <GuestOfficeRoute /> },

  {
    path: "/admin",
    element: (
      <ProtectedRoute allowedRoles={["admin"]}>
        <DashboardLayout role={"admin"} />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="overview" replace /> },
      { path: "overview", element: <Overview /> },
      { path: "virtual-office", element: <OfficeRoute role="admin" /> },
      { path: "messages", element: <Messages role="admin" /> },
      { path: "attendance", element: <AdminAttendancePage /> },
      { path: "schedules", element: <AdminSchedulesPage /> },
      { path: "reports", element: <AdminReportsPage /> },
      { path: "members", element: <AdminMembersPage /> },
      { path: "teams", element: <AdminTeamsPage /> },
      { path: "students", element: <AdminStudentsPage /> },
      { path: "workspaces", element: <AdminWorkspacesPage /> },
      {
        path: "workspaces/:workspaceId/rooms",
        element: <AdminRoomsPage />,
      },
      { path: "workspaces/:workspaceId/layout", element: <OfficeLayoutRoute /> },
      { path: "rooms", element: <Navigate to="/admin/workspaces" replace /> },
      { path: "recordings", element: <RecordingsModuleView role="admin" /> },
      { path: "access-links", element: <AdminAccessLinksPage /> },
      { path: "audit-log", element: <AdminAuditLogPage /> },
      { path: "billing", element: <AdminPlanBillingPage /> },
      { path: "settings", element: <PreferencesModuleView role="admin" /> },
    ],
  },

  {
    path: "/mentor",
    element: (
      <ProtectedRoute allowedRoles={["mentor"]}>
        <DashboardLayout role={"mentor"} />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="home" replace /> },
      { path: "home", element: <MentorHome /> },
      { path: "virtual-office", element: <OfficeRoute role="mentor" /> },
      { path: "messages", element: <Messages role="mentor" /> },
      { path: "sessions", element: <MySessions /> },
      { path: "student-attendance", element: <MentorStudentsAttendancePage /> },
      { path: "recordings", element: <RecordingsModuleView role="mentor" /> },
      { path: "my-attendance", element: <MentorAttendancePage /> },
      { path: "settings", element: <PreferencesModuleView role="mentor" /> },
    ],
  },

  {
    path: "/student",
    element: (
      <ProtectedRoute allowedRoles={["student"]}>
        <DashboardLayout role={"student"} />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="home" replace /> },
      { path: "home", element: <StudentHome /> },
      { path: "virtual-office", element: <OfficeRoute role="student" /> },
      { path: "messages", element: <Messages role="student" /> },
      { path: "schedules", element: <StudentSchedulesPage /> },
      { path: "attendance", element: <StudentAttendancePage /> },
      { path: "recordings", element: <RecordingsModuleView role="student" /> },
      { path: "settings", element: <PreferencesModuleView role="student" /> },
    ],
  },
  {
    path: "/platform",
    element: (
      <ProtectedRoute allowedRoles={["platform"]}>
        <DashboardLayout role={"platform"} />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="requests" replace /> },
      { path: "requests", element: <PlatformRequestsPage /> },
      { path: "contact-messages", element: <PlatformContactMessagesPage /> },
    ],
  },

  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
