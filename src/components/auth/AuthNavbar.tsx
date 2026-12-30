
import { Link } from "react-router-dom";

export default function AuthNavbar() {
  return (
    <header className="min-h-[90px] bg-[#17324D] sm:h-[118px]">
      <div className="mx-auto flex min-h-[90px] h-full max-w-[1600px] items-center justify-between gap-3 px-4 sm:h-[118px] sm:px-8 lg:px-12">
        {/* Logo */}
        <Link
          to="/"
          className="shrink-0 text-lg font-bold tracking-wide text-white sm:text-[28px]"
        >
          CRAFFTIKLOOP
        </Link>

        {/* Register */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-6">
          <p className="hidden whitespace-nowrap text-xs font-medium text-white sm:block sm:text-xl">
            Don't have an account?
          </p>

          <Link
            to="/register/professional"
            className="flex h-11 shrink-0 items-center justify-center rounded-none bg-white px-5 text-sm font-semibold text-[#17324D] transition hover:bg-gray-100 sm:h-auto sm:px-10 sm:py-5 sm:text-lg"
          >
            Register
          </Link>
        </div>
      </div>
    </header>
  );
}
