
import { useEffect, useState } from "react";
import { Bell, Search } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import clientApi from "../../services/clientApi";

interface ArtisanHeaderProps {
  isMenuOpen: boolean;
  onMenuClick: () => void;
}

export default function ArtisanHeader({
  isMenuOpen,
  onMenuClick,
}: ArtisanHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();

  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchUnreadCount = async () => {
      try {
        const response = await clientApi.get(
          "/notifications/unread-count"
        );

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

  const handleNotificationClick = () => {
    navigate("/notification");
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
            isMenuOpen
              ? "scale-x-0 opacity-0"
              : "scale-x-100 opacity-100"
          }`}
        />

        <span
          className={`absolute h-[2px] w-6 rounded-full bg-current transition-all duration-300 ${
            isMenuOpen ? "translate-y-0 -rotate-45" : "translate-y-[7px]"
          }`}
        />
      </button>

      {/* Search */}
      <div className="relative min-w-0 w-full max-w-[710px] flex-1">
        <Search
          size={20}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[#777777]"
        />

        <input
          type="text"
          placeholder="Search jobs"
          className="h-12 w-full rounded-full border border-[#D9DEDF] bg-transparent pl-11 pr-3 text-sm text-[#17324D] outline-none placeholder:text-[#9AA1A5] focus:border-[#1C5B7E] sm:pr-5"
        />
      </div>

      {/* Right side */}
      <div className="ml-1 flex shrink-0 items-center gap-2 sm:ml-4 sm:gap-5 lg:ml-8">
        {/* Notification */}
        <button
          type="button"
          onClick={handleNotificationClick}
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
