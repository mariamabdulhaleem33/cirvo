import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import { GuestRoute, ProtectedRoute } from "./ProtectedRoutes";
import PublicLayout from "@/components/layouts/PublicLayout";
import AuthLayout from "@/components/layouts/AuthLayout";

export const router = createBrowserRouter([

  {
    path: "/",
    element: <PublicLayout/>,
    children: [
      { index: true, element: <div>Home Page</div> },
      { path: "features", element: <div>Features Page</div> },
      { path: "about", element: <div>About Page</div> },
      { path: "pricing", element: <div>Pricing Page</div> },
      { path: "security", element: <div>Security Page</div> },
      { path: "help", element: <div>Help Page</div> },
      { path: "contact", element: <div>Contact Page</div> },
    ],
  },
  {
    path: "/auth",
    element: (
      <GuestRoute>
        <AuthLayout/>
      </GuestRoute>
    ),
    children: [
      { index: true, element: <Navigate to="signin" replace /> },
      { path: "signin", element: <span>Sign In Page</span> },
      { path: "register-company", element: <div>Register Company Page</div> },
      { path: "forgot-password", element: <div>Reset Password Page</div> },
      { path: "success", element: <div>Reset Password Success Page</div> },

    ],
  },

  {
    path: "/admin",
    element: (
      <ProtectedRoute allowedRoles={["admin"]}>
        <Outlet /> {/* هنبدله بـ <DashboardLayout role="admin" /> */}
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="overview" replace /> },
      { path: "overview", element: <div>Admin Overview</div> },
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
        <Outlet /> {/* هنبدله بـ <DashboardLayout role="mentor" /> */}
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
        <Outlet /> {/* هنبدله بـ <DashboardLayout role="student" /> */}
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