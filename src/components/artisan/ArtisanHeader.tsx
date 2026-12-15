
import { useEffect, useRef, useState } from "react";
import { Bell, Search, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import clientApi from "../../services/clientApi";

interface ArtisanHeaderProps {
  isMenuOpen: boolean;
  onMenuClick: () => void;
}

interface ArtisanJob {
  _id?: string;
  title?: string;
  jobLocation?: unknown;
  status?: string;
  budget?: unknown;
  agreedPrice?: unknown;
  serviceId?: unknown;
  [key: string]: unknown;
}

const getReadableValue = (value: unknown): string => {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  if (value && typeof value === "object") {
    const item = value as Record<string, unknown>;
    return String(
      item.name ?? item.title ?? item.city ?? item.address ?? ""
    );
  }

  return "";
};

export default function ArtisanHeader({
  isMenuOpen,
  onMenuClick,
}: ArtisanHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const [unreadCount, setUnreadCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState("");
  const [showResults, setShowResults] = useState(false);

  const [jobs, setJobs] = useState<ArtisanJob[]>([]);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [jobsLoaded, setJobsLoaded] = useState(false);
  const [jobsError, setJobsError] = useState(false);

  const jobsRequestRef = useRef<Promise<void> | null>(null);

  // Fetch unread notification count
  useEffect(() => {
    let isMounted = true;

    const fetchUnreadCount = async () => {
      try {
        const response = await clientApi.get("/notifications/unread-count");
        const data = response.data?.data ?? response.data;

        const count =
          typeof data === "number"
            ? data
            : Number(data?.unreadCount ?? data?.count ?? 0);

        if (isMounted && Number.isFinite(count)) {
          setUnreadCount(count);
        }
      } catch (error) {
        console.error("Failed to fetch unread notifications:", error);
      }
    };

    fetchUnreadCount();

    const interval = window.setInterval(fetchUnreadCount, 30000);

    return () => {
      isMounted = false;
      window.clearInterval(interval);
    };
  }, [location.pathname]);

  // Load Artisan jobs when the user starts searching
  useEffect(() => {
    if (
      !showResults ||
      !searchTerm.trim() ||
      jobsLoaded ||
      jobsRequestRef.current
    ) {
      return;
    }

    setJobsLoading(true);
    setJobsError(false);

    const request = clientApi
      .get("/jobs/my-jobs?page=1&limit=20")
      .then((response) => {
        const jobList = response.data?.data?.jobs?.data;

        if (!Array.isArray(jobList)) {
          throw new Error("Unexpected jobs response format.");
        }

        setJobs(jobList);
        setJobsLoaded(true);
      })
      .catch((error) => {
        console.error("Failed to load jobs for search:", error);
        setJobsError(true);
      })
      .finally(() => {
        setJobsLoading(false);
        jobsRequestRef.current = null;
      });

    jobsRequestRef.current = request;
  }, [searchTerm, showResults, jobsLoaded]);

  // Search through actual job data
  const filteredJobs = jobs.filter((job) => {
    const searchableText = JSON.stringify(job).toLowerCase();
    return searchableText.includes(searchTerm.trim().toLowerCase());
  });

  const handleSearchSelect = (job: ArtisanJob) => {
    if (job._id) {
      navigate(`/my-jobs/${job._id}`);
    } else {
      navigate("/artisan/my-jobs");
    }

    setSearchTerm("");
    setShowResults(false);
  };

  const closeSearch = () => {
    setSearchTerm("");
    setShowResults(false);
  };

  return (
    <header className="flex h-[78px] w-full items-center gap-3 px-4 sm:gap-5 sm:px-6 lg:px-8">
      {/* Mobile Hamburger */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label={isMenuOpen ? "Close sidebar" : "Open sidebar"}
        aria-expanded={isMenuOpen}
        className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#17324D] transition hover:bg-white lg:hidden"
      >
        <span
          className={`absolute h-[2px] w-6 rounded-full bg-current transition-all duration-300 ${
            isMenuOpen ? "translate-y-0 rotate-45" : "-translate-y-[7px]"
          }`}
        />
        <span
          className={`absolute h-[2px] w-6 rounded-full bg-current transition-all duration-200 ${
            isMenuOpen ? "scale-x-0 opacity-0" : "scale-x-100 opacity-100"
          }`}
        />
        <span
          className={`absolute h-[2px] w-6 rounded-full bg-current transition-all duration-300 ${
            isMenuOpen ? "translate-y-0 -rotate-45" : "translate-y-[7px]"
          }`}
        />
      </button>

      {/* Smart Search */}
      <div className="relative min-w-0 w-full max-w-[710px] flex-1">
        <Search
          size={20}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777777]"
        />

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setShowResults(true);
          }}
          onFocus={() => {
            if (searchTerm.trim()) setShowResults(true);
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              setShowResults(false);
            }

            if (e.key === "Enter") {
  const firstJob = filteredJobs[0];

  if (firstJob) {
    handleSearchSelect(firstJob);
  }
}
          }}
          placeholder="Search jobs by title, location, service or status..."
          className="h-12 w-full rounded-full border border-[#D9DEDF] bg-transparent pl-11 pr-10 text-sm text-[#17324D] outline-none placeholder:text-[#9AA1A5] focus:border-[#1C5B7E] sm:pr-5"
        />

        {searchTerm && (
          <button
            type="button"
            onClick={closeSearch}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
            aria-label="Clear search"
          >
            <X size={17} />
          </button>
        )}

        {showResults && searchTerm.trim() && (
          <>
            <button
              type="button"
              aria-label="Close search results"
              onClick={() => setShowResults(false)}
              className="fixed inset-0 z-30 cursor-default"
            />

            <div className="absolute left-0 top-[58px] z-40 max-h-[380px] w-full overflow-y-auto rounded-2xl border border-[#E5E9EC] bg-white py-2 shadow-xl">
              <p className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                Jobs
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
                    key={job._id || index}
                    type="button"
                    onClick={() => handleSearchSelect(job)}
                    className="flex w-full flex-col gap-1 px-4 py-3 text-left transition hover:bg-[#F2F6F8]"
                  >
                    <span className="text-sm font-medium text-[#17324D]">
                      {job.title || "Untitled job"}
                    </span>

                    <span className="text-xs text-gray-500">
                      {[
                        getReadableValue(job.jobLocation),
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
            </div>
          </>
        )}
      </div>

      {/* Right side */}
      <div className="ml-1 flex shrink-0 items-center gap-2 sm:ml-4 sm:gap-5 lg:ml-8">
        {/* Notification */}
        <button
          type="button"
          onClick={() => navigate("/notification")}
          aria-label={
            unreadCount > 0
              ? `${unreadCount} unread notifications`
              : "Open notifications"
          }
          className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#17324D] transition hover:bg-white"
        >
          <Bell size={21} strokeWidth={1.8} />

          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold leading-none text-white">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>

        {/* User */}
        <button
          type="button"
          className="flex shrink-0 items-center gap-2 rounded-full bg-white px-2 py-2 shadow-sm sm:gap-3 sm:px-3"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#17324D] text-xs font-semibold text-white">
            DE
          </div>

          <span className="hidden whitespace-nowrap text-sm font-medium text-[#17324D] sm:inline">
            Dave Ejike
          </span>
        </button>
      </div>
    </header>
  );
}
