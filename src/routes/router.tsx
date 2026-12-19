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
    path: "/admin",
    element: (
      <ProtectedRoute allowedRoles={["admin"]}>
        <DashboardLayout role={"admin"} />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="overview" replace /> },
      { path: "overview", element: <Overview /> },
      { path: "virtual-office", element: <div>Virtual Office</div> },
      { path: "messages", element: <div>Messages</div> },
      { path: "attendance", element: <div>Today's Attendance</div> },
      { path: "schedules", element: <div>Schedules</div> },
      { path: "reports", element: <div>Reports</div> },
      { path: "members", element: <div>Members</div> },
      { path: "rooms", element: <div>Rooms</div> },
      { path: "recordings", element: <div>Recordings</div> },
      { path: "students", element: <div>Students</div> },
      { path: "access-links", element: <div>Access Link</div> },
      { path: "audit-log", element: <div>Audit Log</div> },
      { path: "billing", element: <div>Plan & Billing</div> },
      { path: "settings", element: <div>Settings</div> },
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
      { path: "home", element: <div>Mentor Home</div> },
      { path: "virtual-office", element: <div>Virtual Office</div> },
      { path: "messages", element: <div>Messages</div> },
      { path: "sessions", element: <div>My Sessions</div> },
      { path: "student-attendance", element: <div>Student Attendance</div> },
      { path: "recordings", element: <div>Recordings</div> },
      { path: "my-attendance", element: <div>My Attendance</div> },
      { path: "settings", element: <div>Settings</div> },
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
      { path: "home", element: <div>Student Home</div> },
      { path: "virtual-office", element: <div>Virtual Office</div> },
      { path: "messages", element: <div>Messages</div> },
      { path: "schedules", element: <div>My Schedules</div> },
      { path: "attendance", element: <div>My Attendance</div> },
      { path: "recordings", element: <div>Recordings</div> },
      { path: "settings", element: <div>Settings</div> },
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
