
import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import type { ReactNode } from "react";

import PageLoader from "./components/common/PageLoader";
import { subscribeToGlobalLoading } from "./services/globalLoading";

import DashboardLayout from "./layout/DashboardLayout";
import UserDashboardLayout from "./layout/UserDashboardLayout";
import ArtisanLayout from "./layout/ArtisanLayout";

// ================= PUBLIC PAGES =================

import RoleSelectionPage from "./pages/RoleSelectionPage";
import LandingPage from "./pages/LandingPage";
import LoginPage from "./pages/LoginPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import RegisterUserPage from "./pages/RegisterUserPage";
import VerifyEmailPage from "./pages/VerifyEmailPage";
import RegisterProfessionalPage from "./pages/RegisterProfessionalPage";
import FooterInfoPage from "./pages/FooterInfoPage";
import SupportPage from "./pages/SupportPage";
import PublicCategoriesPage from "./pages/PublicCategoriesPage";
import ProfessionalSearchPage from "./pages/ProfessionalSearchPage";

// ================= ADMIN PAGES =================

import OverviewPage from "./pages/OverviewPage";
import UsersPage from "./pages/UsersPage";
import AgentApplicationsPage from "./pages/AgentApplicationsPage";
import TransactionsPage from "./pages/TransactionsPage";
import WalletDepositsPage from "./pages/WalletDepositsPage";
import CategoriesPage from "./pages/CategoriesPage";
import WithdrawalRequestPage from "./pages/WithdrawalRequestPage";
import WithdrawalHistoryPage from "./pages/WithdrawalHistoryPage";
import AgentEarningsReportPage from "./pages/AgentEarningsReportPage";
import BonusManagementPage from "./pages/BonusManagementPage";

// ================= ARTISAN PAGES =================

import ArtisanDashboardPage from "./pages/artisan/ArtisanDashboardPage";
import PlaceBidPage from "./pages/artisan/PlaceBidPage";
import MyJobsPage from "./pages/artisan/MyJobsPage";
import JobProgressPage from "./pages/artisan/JobProgressPage";
import UpdateJobStatusPage from "./pages/artisan/UpdateJobStatusPage";
import MessagesPage from "./pages/artisan/MessagesPage";
import ChatPage from "./pages/artisan/ChatPage";
import CommissionPage from "./pages/artisan/CommissionPage";
import ProfilePage from "./pages/artisan/ProfilePage";
import WorkerProfilePage from "./pages/artisan/WorkerProfilePage";
import EditProfilePage from "./pages/artisan/EditProfilePage";
import NotificationPage from "./pages/artisan/NotificationPage";

// ================= GENERAL =================

import NotFoundPage from "./pages/NotFoundPage";

// ================= USER DASHBOARD =================

import UserDashboardPage from "./pages/user/UserDashboardPage";
import JobDetailsPage from "./pages/user/JobDetailsPage";
import PostJobPage from "./pages/user/PostJobPage";
import UserMyJobsPage from "./pages/user/MyJobsPage";
import ViewBidsPage from "./pages/user/ViewBidsPage";
import UserMessagesPage from "./pages/user/MessagesPage";
import UserChatPage from "./pages/user/UserChatPage";
import UserProfilePage from "./pages/user/UserProfilePage";
import UserEditProfilePage from "./pages/user/UserEditProfilePage";
import UserSecuritySettingsPage from "./pages/user/UserSecuritySettingsPage";
import UserNotificationsPage from "./pages/user/UserNotificationsPage";
import UserWorkerProfilePage from "./pages/user/WorkerProfilePage";
import RecentActivities from "./pages/user/RecentActivities";

// ================= GLOBAL LOADER =================

function GlobalPageLoading() {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return subscribeToGlobalLoading(setLoading);
  }, []);

  return loading ? <PageLoader /> : null;
}

// ================= ROUTE PROTECTION =================

function AdminProtectedRoute({ children }: { children: ReactNode }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  return <>{children}</>;
}

function UserProtectedRoute({ children }: { children: ReactNode }) {
  const token = localStorage.getItem("accessToken");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

// ================= APP =================

export default function App() {
  return (
    <BrowserRouter>
      <GlobalPageLoading />

      <Routes>
        {/* ================= PUBLIC / USER ================= */}

        <Route path="/" element={<LandingPage />} />
        <Route
  path="/professionals"
  element={<ProfessionalSearchPage />}
/>

        <Route path="/role-selection" element={<RoleSelectionPage />} />

        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<RegisterUserPage />} />

        <Route
          path="/register/professional"
          element={<RegisterProfessionalPage />}
        />

        <Route path="/verify-email" element={<VerifyEmailPage />} />

        {/* ================= FOOTER INFORMATION PAGES ================= */}

        <Route path="/about" element={<FooterInfoPage />} />

        <Route path="/contact" element={<SupportPage />} />

        <Route path="/faqs" element={<FooterInfoPage />} />

        <Route path="/privacy-policy" element={<FooterInfoPage />} />

        <Route path="/terms" element={<FooterInfoPage />} />

        <Route path="/verification" element={<FooterInfoPage />} />

        <Route path="/success-stories" element={<FooterInfoPage />} />

        <Route path="/resources" element={<FooterInfoPage />} />

        <Route path="/find-professionals" element={<FooterInfoPage />} />

        <Route path="/safety-tips" element={<FooterInfoPage />} />

        <Route path="/categories" element={<PublicCategoriesPage />} />

        {/* ================= ARTISAN ================= */}

        <Route element={<ArtisanLayout />}>
          <Route path="/artisan" element={<ArtisanDashboardPage />} />

          <Route path="/artisan/my-jobs" element={<MyJobsPage />} />

          <Route path="/my-jobs/:jobId" element={<JobProgressPage />} />

          <Route path="/artisan/place-bid" element={<PlaceBidPage />} />

          <Route
            path="/my-jobs/update-status"
            element={<UpdateJobStatusPage />}
          />

          <Route path="/messages" element={<MessagesPage />} />

          <Route path="/messages/chat" element={<ChatPage />} />

          <Route path="/commission" element={<CommissionPage />} />

          <Route path="/profile" element={<ProfilePage />} />

          <Route path="/profile/view" element={<WorkerProfilePage />} />

          <Route path="/profile/edit" element={<EditProfilePage />} />

          <Route path="/notification" element={<NotificationPage />} />
        </Route>

        {/* ================= ADMIN ================= */}

        <Route path="/admin/login" element={<AdminLoginPage />} />

        <Route
          path="/admin"
          element={
            <AdminProtectedRoute>
              <DashboardLayout />
            </AdminProtectedRoute>
          }
        >
          <Route index element={<OverviewPage />} />

          <Route path="users" element={<UsersPage />} />

          <Route
            path="agent-applications"
            element={<AgentApplicationsPage />}
          />

          <Route path="transactions" element={<TransactionsPage />} />

          <Route path="wallet-deposits" element={<WalletDepositsPage />} />

          <Route
            path="withdrawal-request"
            element={<WithdrawalRequestPage />}
          />

          <Route
            path="withdrawal-history"
            element={<WithdrawalHistoryPage />}
          />

          <Route
            path="agent-earnings-report"
            element={<AgentEarningsReportPage />}
          />

          <Route path="bonus-management" element={<BonusManagementPage />} />

          <Route path="categories" element={<CategoriesPage />} />
        </Route>

        {/* ================= USER DASHBOARD ================= */}

        <Route
          path="/dashboard"
          element={
            <UserProtectedRoute>
              <UserDashboardLayout />
            </UserProtectedRoute>
          }
        >
          <Route index element={<UserDashboardPage />} />

          <Route path="jobs" element={<UserMyJobsPage />} />

          <Route path="jobs/bids" element={<ViewBidsPage />} />

          <Route path="jobs/:id" element={<JobDetailsPage />} />

          <Route path="post" element={<PostJobPage />} />

          <Route path="messages" element={<UserMessagesPage />} />

          <Route path="messages/:id" element={<UserChatPage />} />

          <Route path="profile" element={<UserProfilePage />} />

          <Route path="profile/edit" element={<UserEditProfilePage />} />

          <Route
            path="profile/security"
            element={<UserSecuritySettingsPage />}
          />

          <Route
            path="notifications"
            element={<UserNotificationsPage />}
          />

          <Route
            path="messages/:id/profile"
            element={<UserWorkerProfilePage />}
          />

          <Route
            path="messages/:id/recent-activities"
            element={<RecentActivities />}
          />
        </Route>

        {/* ================= 404 ================= */}

        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
        }}
      />
    </BrowserRouter>
  );
}
