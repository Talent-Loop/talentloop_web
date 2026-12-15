
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiBell,
  FiSearch,
  FiMenu,
  FiX,
  FiChevronDown,
  FiUser,
  FiEdit,
  FiShield,
  FiLogOut,
} from "react-icons/fi";
import clientApi from "../../services/clientApi";

interface UserTopbarProps {
  showSearch?: boolean;
  onMenuClick?: () => void;
  mobileMenuOpen?: boolean;
}

interface ClientJob {
  _id?: string;
  id?: string;
  title?: string;
  category?: string | { name?: string };
  service?: string | { name?: string };
  status?: string;
  jobLocation?: string;
  location?: string;
  provider?: string | {
    name?: string;
    fullName?: string;
  };
  [key: string]: unknown;
}

const getReadableValue = (value: unknown): string => {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (value && typeof value === "object") {
    const item = value as Record<string, unknown>;

    return String(
      item.name ??
      item.title ??
      item.city ??
      item.address ??
      ""
    );
  }

  return "";
};

export default function UserTopbar({
  showSearch = true,
  onMenuClick,
  mobileMenuOpen = false,
}: UserTopbarProps) {
  const navigate = useNavigate();

  const [unreadCount, setUnreadCount] = useState(0);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  // Search states
  const [searchTerm, setSearchTerm] = useState("");
  const [showResults, setShowResults] = useState(false);

  const [jobs, setJobs] = useState<ClientJob[]>([]);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [jobsLoaded, setJobsLoaded] = useState(false);
  const [jobsError, setJobsError] = useState(false);

  const jobsRequestRef = useRef<Promise<void> | null>(null);

  // Fetch unread notification count
  useEffect(() => {
    let isMounted = true;

    const fetchUnreadCount = async () => {
      try {
        const response = await clientApi.get(
          "/notifications/unread-count"
        );

        const result = response.data?.data ?? response.data;

        const count =
          typeof result === "number"
            ? result
            : Number(
                result?.unreadCount ??
                result?.count ??
                0
              );

        if (isMounted) {
          setUnreadCount(
            Number.isFinite(count) ? count : 0
          );
        }
      } catch (error) {
        console.error(
          "Failed to fetch unread notifications:",
          error
        );
      }
    };

    fetchUnreadCount();

    const interval = window.setInterval(
      fetchUnreadCount,
      30000
    );

    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, []);

  // Load client jobs when search starts
  useEffect(() => {
    if (
      !showResults ||
      !searchTerm.trim() ||
      jobsLoaded ||
      jobsRequestRef.current
    ) {
      return;
    }

    let isMounted = true;

    setJobsLoading(true);
    setJobsError(false);

    const request = clientApi
      .get("/jobs/my-jobs", {
        params: {
          page: 1,
          limit: 20,
          sort: "-createdAt",
        },
      })
      .then((response) => {
        const payload = response.data?.data;

        let jobList: ClientJob[] = [];

        if (Array.isArray(payload)) {
          jobList = payload;
        } else if (
          Array.isArray(payload?.jobs?.data)
        ) {
          jobList = payload.jobs.data;
        } else if (
          Array.isArray(payload?.data)
        ) {
          jobList = payload.data;
        } else {
          throw new Error(
            "Unexpected jobs response format."
          );
        }

        if (isMounted) {
          setJobs(jobList);
          setJobsLoaded(true);
        }
      })
      .catch((error) => {
        console.error(
          "Failed to load jobs for search:",
          error
        );

        if (isMounted) {
          setJobsError(true);
        }
      })
      .finally(() => {
        if (isMounted) {
          setJobsLoading(false);
        }

        jobsRequestRef.current = null;
      });

    jobsRequestRef.current = request;

    return () => {
      isMounted = false;
    };
  }, [searchTerm, showResults, jobsLoaded]);

  // Search actual client job data
  const filteredJobs = jobs.filter((job) => {
    const searchableText = [
      job.title,
      getReadableValue(job.category),
      getReadableValue(job.service),
      job.status,
      job.jobLocation,
      job.location,
      getReadableValue(job.provider),
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(
      searchTerm.trim().toLowerCase()
    );
  });

  const handleSearchSelect = (job: ClientJob) => {
    setSearchTerm("");
    setShowResults(false);

    if (job._id || job.id) {
      navigate(`/dashboard/jobs/${job._id ?? job.id}`);
    } else {
      navigate("/dashboard/jobs");
    }
  };

  const closeSearch = () => {
    setSearchTerm("");
    setShowResults(false);
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    setProfileDropdownOpen(false);
    navigate("/login");
  };

  const handleProfileNavigation = (path: string) => {
    setProfileDropdownOpen(false);
    navigate(path);
  };

  return (
    <header className="fixed left-0 right-0 top-0 z-40 h-[80px] bg-[#F7FAF9] md:left-[261px]">
      <div className="flex h-full min-w-0 items-center gap-2 px-3 sm:gap-4 sm:px-6 lg:px-8">

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={onMenuClick}
          aria-label={
            mobileMenuOpen ? "Close menu" : "Open menu"
          }
          aria-expanded={mobileMenuOpen}
          className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl text-[#17364A] transition hover:bg-[#E8EFF2] md:hidden"
        >
          {mobileMenuOpen ? (
            <FiX className="h-6 w-6" />
          ) : (
            <FiMenu className="h-6 w-6" />
          )}
        </button>

        {/* Smart Search */}
        {showSearch ? (
          <div className="relative flex h-[44px] min-w-0 flex-1 items-center rounded-full border border-[#0D2E431F] bg-white px-3 sm:h-[48px] sm:px-4 md:max-w-[748px]">
            <FiSearch className="mr-2 h-5 w-5 flex-shrink-0 text-[#64748B] sm:mr-3" />

            <input
              type="search"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setShowResults(true);
              }}
              onFocus={() => {
                if (searchTerm.trim()) {
                  setShowResults(true);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setShowResults(false);
                }

                if (e.key === "Enter") {
                  if (filteredJobs[0]) {
                    handleSearchSelect(filteredJobs[0]);
                  }
                }
              }}
              placeholder="Search jobs by title, service, location..."
              aria-label="Search your dashboard jobs"
              className="w-full min-w-0 border-none bg-transparent text-[13px] text-[#24364B] outline-none placeholder:text-[#94A3B8] sm:text-[14px]"
            />

            {searchTerm && (
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Clear search"
                className="ml-2 flex-shrink-0 text-gray-400 transition hover:text-gray-700"
              >
                <FiX className="h-4 w-4" />
              </button>
            )}

            {/* Search results */}
            {showResults && searchTerm.trim() && (
              <>
                <button
                  type="button"
                  aria-label="Close search results"
                  onClick={() => setShowResults(false)}
                  className="fixed inset-0 z-30 cursor-default"
                />

                <div className="absolute left-0 top-[55px] z-40 max-h-[380px] w-full min-w-[260px] overflow-y-auto rounded-2xl border border-[#E5E9EC] bg-white py-2 shadow-xl">

                  <p className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Your Jobs
                  </p>

                  {jobsLoading ? (
                    <p className="px-4 py-5 text-sm text-gray-500">
                      Searching your jobs...
                    </p>
                  ) : jobsError ? (
                    <p className="px-4 py-5 text-sm text-red-500">
                      Couldn't load jobs. Please try again.
                    </p>
                  ) : filteredJobs.length > 0 ? (
                    filteredJobs.slice(0, 8).map((job, index) => (
                      <button
                        key={job._id || job.id || index}
                        type="button"
                        onClick={() => handleSearchSelect(job)}
                        className="flex w-full flex-col gap-1 px-4 py-3 text-left transition hover:bg-[#F2F6F8]"
                      >
                        <span className="text-sm font-medium text-[#17364A]">
                          {job.title || "Untitled job"}
                        </span>

                        <span className="text-xs text-gray-500">
                          {[
                            getReadableValue(job.category) ||
                              getReadableValue(job.service),
                            getReadableValue(
                              job.jobLocation ?? job.location
                            ),
                            getReadableValue(job.status),
                          ]
                            .filter(Boolean)
                            .join(" • ")}
                        </span>
                      </button>
                    ))
                  ) : (
                    <p className="px-4 py-5 text-sm text-gray-500">
                      No matching jobs found.
                    </p>
                  )}

                  {!jobsLoading && !jobsError && (
                    <button
                      type="button"
                      onClick={() => {
                        setShowResults(false);
                        navigate("/dashboard/jobs");
                      }}
                      className="w-full border-t border-slate-100 px-4 py-3 text-left text-xs font-semibold text-[#17364A] transition hover:bg-slate-50"
                    >
                      View all jobs
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="min-w-0 flex-1" />
        )}

        {/* Right side */}
        <div className="ml-auto flex flex-shrink-0 items-center gap-1 sm:gap-3">

          {/* Notifications */}
          <button
            type="button"
            onClick={() =>
              navigate("/dashboard/notifications")
            }
            aria-label={
              unreadCount > 0
                ? `Notifications, ${unreadCount} unread`
                : "Notifications"
            }
            className="relative flex h-10 w-9 items-center justify-center rounded-full transition hover:bg-[#E8EFF2] sm:w-10"
          >
            <FiBell className="h-5 w-5 text-[#64748B]" />

            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 h-[7px] w-[7px] rounded-full bg-red-500 ring-2 ring-[#F7FAF9]" />
            )}
          </button>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() =>
                setProfileDropdownOpen((open) => !open)
              }
              aria-expanded={profileDropdownOpen}
              aria-haspopup="true"
              aria-label="Open profile menu"
              className="flex h-10 items-center gap-2 rounded-full bg-white px-1.5 shadow-sm transition hover:bg-[#F1F5F9] sm:h-12 sm:px-2 sm:pr-3"
            >
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[#0D2E43] text-[11px] font-semibold text-white sm:h-9 sm:w-9 sm:text-xs">
                MA
              </div>

              <span className="hidden whitespace-nowrap text-[13px] font-semibold text-[#24364B] lg:inline">
                Mike Alfred
              </span>

              <FiChevronDown
                className={`hidden h-4 w-4 text-[#64748B] transition-transform duration-200 sm:block ${
                  profileDropdownOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {profileDropdownOpen && (
              <>
                <button
                  type="button"
                  aria-label="Close profile menu"
                  className="fixed inset-0 z-40 cursor-default"
                  onClick={() => setProfileDropdownOpen(false)}
                />

                <div className="absolute right-0 top-full z-50 mt-3 w-56 overflow-hidden rounded-xl border border-slate-100 bg-white py-2 shadow-xl">

                  <div className="border-b border-slate-100 px-4 py-3">
                    <p className="text-sm font-semibold text-[#24364B]">
                      Mike Alfred
                    </p>
                    <p className="text-xs text-slate-500">
                      My Account
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      handleProfileNavigation("/dashboard/profile")
                    }
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm text-[#334155] transition hover:bg-slate-50"
                  >
                    <FiUser className="h-4 w-4" />
                    My Profile
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleProfileNavigation("/dashboard/profile/edit")
                    }
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm text-[#334155] transition hover:bg-slate-50"
                  >
                    <FiEdit className="h-4 w-4" />
                    Edit Profile
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleProfileNavigation("/dashboard/profile/security")
                    }
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm text-[#334155] transition hover:bg-slate-50"
                  >
                    <FiShield className="h-4 w-4" />
                    Security
                  </button>

                  <div className="my-1 border-t border-slate-100" />

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 px-4 py-3 text-sm text-red-600 transition hover:bg-red-50"
                  >
                    <FiLogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
