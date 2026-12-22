
import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiBell,
  FiSearch,
  FiCheckCircle,
  FiInfo,
  FiX,
  FiTrash2,
  FiRefreshCw,
} from "react-icons/fi";

import { getCurrentUser } from "../services/auth";
import type { User } from "../types/users";
import axios from "axios";

import {
  getNotifications,
  getUnreadNotificationCount,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  clearAllNotifications,
  type AdminNotification,
} from "../services/notifications";

interface TopbarProps {
  onMenuClick: () => void;
  isMenuOpen: boolean;
}

export default function Topbar({
  onMenuClick,
  isMenuOpen,
}: TopbarProps) {
  const [user, setUser] = useState<User | null>(null);
  const [search, setSearch] = useState("");

  const [notifications, setNotifications] = useState<
    AdminNotification[]
  >([]);

  const [unreadCount, setUnreadCount] = useState(0);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState("");

  const [actionLoading, setActionLoading] = useState(false);

  const notificationRef = useRef<HTMLDivElement>(null);

  // Fetch admin profile
  useEffect(() => {
    const fetchUser = async (): Promise<void> => {
      try {
        const response = await getCurrentUser();

        console.log("CURRENT USER:", response);

        setUser(response.data);
      } catch (error: unknown) {
        console.error("Failed to fetch user:", error);

        if (
          axios.isAxiosError(error) &&
          error.response?.status === 401
        ) {
          localStorage.removeItem("token");
          window.location.href = "/admin/login";
        }
      }
    };

    fetchUser();
  }, []);

  // Fetch unread notification count
  const fetchUnreadCount = async () => {
    try {
      const count = await getUnreadNotificationCount();
      setUnreadCount(count);
    } catch (error) {
      console.error("Failed to fetch unread notification count:", error);
    }
  };

  useEffect(() => {
    fetchUnreadCount();
  }, []);

  // Fetch notification list
  const fetchNotifications = async () => {
    setLoadingNotifications(true);
    setNotificationError("");

    try {
      const data = await getNotifications(1, 10);
      setNotifications(data);

      // Refresh unread count after loading notifications
      await fetchUnreadCount();
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
      setNotificationError("Unable to load notifications. Please try again.");
    } finally {
      setLoadingNotifications(false);
    }
  };

  // Open dropdown and load latest notifications
  const handleNotificationToggle = () => {
    if (notificationOpen) {
      setNotificationOpen(false);
      return;
    }

    setNotificationOpen(true);
    fetchNotifications();
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target as Node)
      ) {
        setNotificationOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  // Mark one notification as read
  const handleMarkAsRead = async (notification: AdminNotification) => {
    if (notification.isRead || actionLoading) return;

    try {
      await markNotificationAsRead(notification._id);

      setNotifications((previous) =>
        previous.map((item) =>
          item._id === notification._id
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((previous) => Math.max(0, previous - 1));
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
      setNotificationError("Could not update this notification.");
    }
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    if (actionLoading || unreadCount === 0) return;

    setActionLoading(true);

    try {
      await markAllNotificationsAsRead();

      setNotifications((previous) =>
        previous.map((item) => ({
          ...item,
          isRead: true,
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to mark all notifications as read:", error);
      setNotificationError("Could not mark all notifications as read.");
    } finally {
      setActionLoading(false);
    }
  };

  // Clear all notifications
  const handleClearAll = async () => {
    if (actionLoading || notifications.length === 0) return;

    setActionLoading(true);

    try {
      await clearAllNotifications();

      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error("Failed to clear notifications:", error);
      setNotificationError("Could not clear notifications.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleLogout = (): void => {
    localStorage.removeItem("token");
    window.location.href = "/admin/login";
  };

  const fullName =
    user ? `${user.firstName} ${user.lastName}` : "";

  const initials =
    fullName
      .split(" ")
      .map((part: string) => part.charAt(0))
      .join("")
      .toUpperCase() || "AD";

  const formatNotificationDate = (dateString: string) => {
    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleString("en-NG", {
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="mb-5 sm:mb-6">
      <div className="flex items-center justify-between gap-3 sm:gap-6">

        {/* Mobile Hamburger */}
        <motion.button
          type="button"
          onClick={onMenuClick}
          aria-label={
            isMenuOpen
              ? "Close navigation menu"
              : "Open navigation menu"
          }
          aria-expanded={isMenuOpen}
          whileTap={{ scale: 0.9 }}
          className="relative flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#17364C] shadow-sm transition-colors hover:bg-slate-50 md:hidden"
        >
          <span className="relative flex h-5 w-6 flex-col items-center justify-center">
            <motion.span
              animate={{
                rotate: isMenuOpen ? 45 : 0,
                y: isMenuOpen ? 0 : -7,
              }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="absolute h-[2px] w-6 rounded-full bg-current"
            />

            <motion.span
              animate={{
                opacity: isMenuOpen ? 0 : 1,
                scaleX: isMenuOpen ? 0 : 1,
              }}
              transition={{ duration: 0.2 }}
              className="absolute h-[2px] w-6 rounded-full bg-current"
            />

            <motion.span
              animate={{
                rotate: isMenuOpen ? -45 : 0,
                y: isMenuOpen ? 0 : 7,
              }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="absolute h-[2px] w-6 rounded-full bg-current"
            />
          </span>
        </motion.button>

        {/* Search */}
        <div className="hidden flex-1 sm:block">
          <div className="relative w-full">
            <FiSearch className="absolute left-5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email"
              className="h-12 w-full rounded-full border border-slate-200 bg-white pl-14 pr-5 text-sm text-slate-700 outline-none transition focus:border-slate-300 focus:ring-2 focus:ring-slate-200 sm:h-14"
            />
          </div>
        </div>

        {/* Right Actions */}
        <div className="ml-auto flex flex-shrink-0 items-center gap-2 sm:gap-4">

          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <button
              type="button"
              aria-label={`Notifications, ${unreadCount} unread`}
              aria-expanded={notificationOpen}
              onClick={handleNotificationToggle}
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <FiBell className="h-5 w-5" />

              {unreadCount > 0 && (
                <span className="absolute right-1 top-1 flex h-2.5 w-2.5 items-center justify-center rounded-full border-2 border-white bg-red-500" />
              )}
            </button>

            <AnimatePresence>
              {notificationOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.97 }}
                  transition={{ duration: 0.18 }}
                  className="fixed left-3 right-3 top-[76px] z-[100] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-3 sm:w-[380px]"
                >
                  {/* Header */}
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-4">
                    <div>
                      <h3 className="text-base font-semibold text-slate-800">
                        Notifications
                      </h3>

                      <p className="mt-0.5 text-xs text-slate-500">
                        {unreadCount} unread notifications
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          disabled={actionLoading}
                          onClick={handleMarkAllAsRead}
                          className="whitespace-nowrap text-xs font-medium text-[#123B5D] transition hover:text-blue-700 disabled:opacity-50"
                        >
                          Mark all as read
                        </button>
                      )}

                      <button
                        type="button"
                        aria-label="Close notifications"
                        onClick={() => setNotificationOpen(false)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      >
                        <FiX className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {/* Notification List */}
                  <div className="max-h-[min(420px,65vh)] overflow-y-auto">

                    {loadingNotifications ? (
                      <div className="flex flex-col items-center justify-center px-4 py-10">
                        <FiRefreshCw className="h-6 w-6 animate-spin text-[#123B5D]" />
                        <p className="mt-3 text-sm text-slate-500">
                          Loading notifications...
                        </p>
                      </div>
                    ) : notificationError ? (
                      <div className="px-4 py-10 text-center">
                        <p className="text-sm text-red-500">
                          {notificationError}
                        </p>

                        <button
                          type="button"
                          onClick={fetchNotifications}
                          className="mt-3 text-sm font-semibold text-[#123B5D] hover:underline"
                        >
                          Try again
                        </button>
                      </div>
                    ) : notifications.length > 0 ? (
                      notifications.map((notification) => (
                        <button
                          key={notification._id}
                          type="button"
                          onClick={() => handleMarkAsRead(notification)}
                          className={`flex w-full items-start gap-3 border-b border-slate-100 px-4 py-4 text-left transition hover:bg-slate-50 ${
                            !notification.isRead
                              ? "bg-blue-50/40"
                              : "bg-white"
                          }`}
                        >
                          <div className="mt-0.5 flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-slate-100">
                            {notification.isRead ? (
                              <FiCheckCircle className="h-5 w-5 text-emerald-500" />
                            ) : (
                              <FiInfo className="h-5 w-5 text-blue-500" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-semibold text-slate-800">
                                {notification.title}
                              </p>

                              {!notification.isRead && (
                                <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-blue-600" />
                              )}
                            </div>

                            <p className="mt-1 break-words text-xs leading-5 text-slate-500">
                              {notification.message}
                            </p>

                            <p className="mt-2 text-[11px] text-slate-400">
                              {formatNotificationDate(notification.createdAt)}
                            </p>
                          </div>
                        </button>
                      ))
                    ) : (
                      <div className="px-4 py-10 text-center">
                        <FiBell className="mx-auto h-8 w-8 text-slate-300" />

                        <p className="mt-3 text-sm font-medium text-slate-600">
                          No notifications yet
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                          You're all caught up.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3">
                    <p className="text-xs text-slate-400">
                      Admin notifications
                    </p>

                    {notifications.length > 0 && (
                      <button
                        type="button"
                        disabled={actionLoading}
                        onClick={handleClearAll}
                        className="flex items-center gap-1.5 text-xs font-medium text-red-500 transition hover:text-red-700 disabled:opacity-50"
                      >
                        <FiTrash2 className="h-3.5 w-3.5" />
                        Clear all
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Logout */}
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-100 sm:px-3 sm:text-sm"
          >
            Logout
          </button>

          {/* Admin Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#123B5D] text-xs font-semibold text-white sm:h-10 sm:w-10 sm:text-sm">
              {initials}
            </div>

            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-slate-700">
                {fullName || "Loading..."}
              </p>

              <p className="text-xs text-slate-500">
                {user?.email || ""}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
