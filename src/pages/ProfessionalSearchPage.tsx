
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  MapPin,
  ArrowLeft,
  BriefcaseBusiness,
} from "lucide-react";

export default function ProfessionalSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [service, setService] = useState(
    searchParams.get("service") || ""
  );

  const [location, setLocation] = useState(
    searchParams.get("location") || ""
  );

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!service.trim() || !location.trim()) return;

    setSearchParams({
      service: service.trim(),
      location: location.trim(),
    });
  };

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-[#17324D] px-5 py-5 text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link to="/" className="text-2xl font-extrabold tracking-wide">
           CRAFTTIKLOOP
          </Link>

          <Link
            to="/login"
            className="rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-[#17324D] transition hover:bg-slate-100"
          >
            Login
          </Link>
        </div>
      </header>

      {/* Search Section */}
      <section className="bg-white px-5 py-12">
        <div className="mx-auto max-w-7xl">
          <Link
            to="/"
            className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#17324D]"
          >
            <ArrowLeft size={17} />
            Back to Home
          </Link>

          <h1 className="text-3xl font-bold text-[#17324D] md:text-4xl">
            Find the right professional
          </h1>

          <p className="mt-3 text-slate-500">
            Search for skilled professionals who can help you get the job done.
          </p>

          <form
            onSubmit={handleSearch}
            className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-[1fr_1fr_auto]"
          >
            <div className="relative">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="What service do you need?"
                value={service}
                onChange={(e) => setService(e.target.value)}
                required
                className="h-14 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-4 outline-none transition focus:border-[#17324D]"
              />
            </div>

            <div className="relative">
              <MapPin
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Enter your location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                required
                className="h-14 w-full rounded-xl border border-slate-200 bg-white pl-12 pr-4 outline-none transition focus:border-[#17324D]"
              />
            </div>

            <button
              type="submit"
              className="h-14 rounded-xl bg-[#17324D] px-8 font-semibold text-white transition hover:bg-[#20466E]"
            >
              SEARCH
            </button>
          </form>
        </div>
      </section>

      {/* Results Section */}
      <section className="mx-auto max-w-7xl px-5 py-14">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-[#17324D]">
            Search results
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Showing search criteria for your request.
          </p>
        </div>

        {/* Search Criteria */}
        <div className="mb-8 flex flex-wrap gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700">
            <BriefcaseBusiness size={16} className="text-[#17324D]" />
            {service || "No service selected"}
          </div>

          <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm text-slate-700">
            <MapPin size={16} className="text-[#17324D]" />
            {location || "No location selected"}
          </div>
        </div>

        {/* Empty State */}
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-slate-100">
            <Search size={30} className="text-[#17324D]" />
          </div>

          <h3 className="mt-6 text-xl font-bold text-[#17324D]">
            Professional search is coming together!
          </h3>

          <p className="mx-auto mt-3 max-w-lg leading-7 text-slate-500">
            Your search criteria have been received. We're preparing to connect
            you with professionals offering the services you need in your area.
          </p>

          <Link
            to="/"
            className="mt-7 inline-flex rounded-xl bg-[#17324D] px-7 py-3 font-semibold text-white transition hover:bg-[#20466E]"
          >
            Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}
