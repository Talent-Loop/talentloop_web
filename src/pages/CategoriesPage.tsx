
import { useEffect, useState } from "react";

import {
  Search,
  MapPin,
  BadgeCheck,
  Star,
  LayoutGrid,
  List,
  SlidersHorizontal,
  Wrench,
  Paintbrush,
  Hammer,
  AirVent,
  Zap,
  Scissors,
  UserRound,
  X,
} from "lucide-react";

import {
  getCategories,
  getServiceCategories,
  getPublicProfessionals,
} from "../services/categories";

import type {
  ServiceCategory,
  Professional,
} from "../services/categories";

const filterButtons = [
  { label: "All Categories", icon: null },
  { label: "Verified Only", icon: <BadgeCheck size={16} /> },
  { label: "Near Me", icon: <MapPin size={16} /> },
  { label: "Top Rated", icon: <Star size={16} /> },
];

const getServiceIcon = (name: string) => {
  const value = name.toLowerCase();

  if (value.includes("plumb")) return <Wrench size={22} />;
  if (value.includes("paint")) return <Paintbrush size={22} />;

  if (
    value.includes("carpent") ||
    value.includes("mason") ||
    value.includes("brick")
  ) {
    return <Hammer size={22} />;
  }

  if (value.includes("ac") || value.includes("air")) {
    return <AirVent size={22} />;
  }

  if (value.includes("electric")) {
    return <Zap size={22} />;
  }

  if (value.includes("tailor") || value.includes("fashion")) {
    return <Scissors size={22} />;
  }

  return <UserRound size={22} />;
};

export default function CategoriesPage() {
  const [activeFilter, setActiveFilter] = useState("All Categories");

  const [services, setServices] = useState<ServiceCategory[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [view, setView] = useState<"grid" | "list">("grid");

  const [selectedCategory, setSelectedCategory] = useState("");
  const [sortBy, setSortBy] = useState("");

  const [appliedCategory, setAppliedCategory] = useState("");
  const [appliedSort, setAppliedSort] = useState("");

  const [showFilter, setShowFilter] = useState(false);
  const [categories, setCategories] = useState<string[]>([]);
  const [error, setError] = useState("");

  // Professionals
  const [selectedService, setSelectedService] =
    useState<ServiceCategory | null>(null);

  const [showWorkers, setShowWorkers] = useState(false);
  const [workers, setWorkers] = useState<Professional[]>([]);
  const [workersLoading, setWorkersLoading] = useState(false);
  const [workersError, setWorkersError] = useState("");

  const [workerPage, setWorkerPage] = useState(1);
  const [workerTotalPages, setWorkerTotalPages] = useState(1);
  const [workerTotal, setWorkerTotal] = useState(0);

  // Location filter
  const [workerCity, setWorkerCity] = useState("");
  const [cityInput, setCityInput] = useState("");
  const [showCityInput, setShowCityInput] = useState(false);

  // Fetch services
  const fetchServices = async (
    searchTerm: string,
    category: string,
    sort: string
  ) => {
    try {
      setLoading(true);
      setError("");

      const data = await getCategories(
        category || undefined,
        searchTerm || undefined,
        sort || undefined,
        50
      );

      setServices(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to fetch services:", error);
      setError("Unable to load services. Please try again.");
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch available service categories
  useEffect(() => {
    getServiceCategories()
      .then((data) => {
        setCategories(Array.isArray(data) ? data : []);
      })
      .catch((error) => {
        console.error("Failed to fetch service categories:", error);
      });
  }, []);

  // Search and filter services
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchServices(search, appliedCategory, appliedSort);
    }, search ? 400 : 0);

    return () => clearTimeout(timer);
  }, [search, appliedCategory, appliedSort]);

  // Fetch professionals
  const fetchWorkers = async (
    serviceName = "",
    city = "",
    page = 1
  ) => {
    try {
      setWorkersLoading(true);
      setWorkersError("");

      const response = await getPublicProfessionals({
        q: serviceName || undefined,
        city: city || undefined,
        page,
        limit: 20,
      });

      setWorkers(response.items ?? []);
      setWorkerPage(response.page ?? page);
      setWorkerTotalPages(response.totalPages ?? 1);
      setWorkerTotal(response.total ?? 0);
    } catch (error) {
      console.error("Failed to fetch professionals:", error);
      setWorkersError(
        "Unable to load professionals. Please try again."
      );
      setWorkers([]);
      setWorkerTotal(0);
    } finally {
      setWorkersLoading(false);
    }
  };

  // Open workers for a particular service
  const openWorkers = (service: ServiceCategory) => {
    setSelectedService(service);
    setShowWorkers(true);

    setActiveFilter("All Categories");
    setWorkerCity("");
    setCityInput("");
    setShowCityInput(false);

    setWorkers([]);
    setWorkerPage(1);
    setWorkerTotalPages(1);

    fetchWorkers(service.name);
  };

  // Open all professionals
  const openAllWorkers = (filter: string) => {
    setSelectedService(null);
    setShowWorkers(true);

    setActiveFilter(filter);
    setWorkerCity("");
    setCityInput("");
    setShowCityInput(filter === "Near Me");

    setWorkers([]);
    setWorkerPage(1);
    setWorkerTotalPages(1);

    fetchWorkers();
  };

  // Close workers modal
  const closeWorkers = () => {
    setShowWorkers(false);
    setSelectedService(null);
    setWorkers([]);
    setWorkerCity("");
    setCityInput("");
    setShowCityInput(false);
    setActiveFilter("All Categories");
  };

  // Apply city filter
  const applyCityFilter = () => {
    const city = cityInput.trim();

    if (!city) return;

    setWorkerCity(city);
    fetchWorkers(selectedService?.name ?? "", city, 1);
  };

  // Popular services
  const popularServices = [...services]
    .sort(
      (a, b) =>
        (b.popularityCount ?? 0) - (a.popularityCount ?? 0)
    )
    .slice(0, 6);

  // Apply professional filters locally to the current API page
  const visibleWorkers = [...workers]
    .filter((worker) => {
      if (activeFilter === "Verified Only") {
        return worker.verified === true;
      }

      return true;
    })
    .sort((a, b) => {
      if (activeFilter === "Top Rated") {
        return (b.ratingAvg ?? 0) - (a.ratingAvg ?? 0);
      }

      return 0;
    });

  const applyFilters = () => {
    setAppliedCategory(selectedCategory);
    setAppliedSort(sortBy);
    setShowFilter(false);
  };

  return (
    <section className="min-w-0 space-y-7 sm:space-y-10">

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-[#22324A] sm:text-3xl lg:text-[40px]">
            Categories Management
          </h1>

          <p className="mt-2 text-sm text-[#7A8797] sm:text-base lg:text-[17px]">
            Manage and monitor all service categories on the platform
          </p>
        </div>

        <div className="relative self-start">
          <button
            onClick={() => setShowFilter(!showFilter)}
            className="flex items-center gap-2 rounded-full border border-[#E5E7EB] bg-white px-5 py-3 text-sm font-medium text-[#22324A] shadow-sm hover:bg-slate-50 sm:px-6"
          >
            <SlidersHorizontal size={16} />
            Filter
          </button>

          {showFilter && (
            <div className="absolute right-0 z-50 mt-3 w-[min(288px,calc(100vw-48px))] rounded-2xl border border-[#E5E7EB] bg-white p-5 shadow-xl">
              <p className="mb-2 text-sm font-semibold">
                Category
              </p>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="mb-4 w-full rounded-lg border border-[#E5E7EB] p-2"
              >
                <option value="">All Categories</option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <p className="mb-2 text-sm font-semibold">
                Sort
              </p>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="mb-5 w-full rounded-lg border border-[#E5E7EB] p-2"
              >
                <option value="">Default</option>
                <option value="popular">Popular</option>
                <option value="name">Name</option>
              </select>

              <button
                onClick={applyFilters}
                className="w-full rounded-xl bg-[#17324D] py-3 text-white hover:bg-[#22476D]"
              >
                Apply Filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Popular Services */}
      <div>
        <h2 className="mb-5 text-xl font-bold text-[#22324A] sm:mb-6 sm:text-2xl lg:text-[28px]">
          Most popular services
        </h2>

        {loading ? (
          <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-slate-500">
            Loading popular services...
          </div>
        ) : popularServices.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 py-12 text-center text-slate-500">
            No popular services found.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 xl:grid-cols-6 xl:gap-6">
            {popularServices.map((item) => (
              <div
                key={item._id}
                className="rounded-2xl border border-[#E8EDF2] bg-white px-2 py-6 shadow-sm transition hover:shadow-md sm:rounded-[24px] sm:py-8"
              >
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF5FB] text-[#17324D] sm:h-14 sm:w-14">
                  {getServiceIcon(item.name)}
                </div>

                <p className="mt-4 text-center text-sm font-medium text-[#22324A] sm:mt-5 sm:text-base">
                  {item.name}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2 sm:gap-3 lg:gap-4">
          {filterButtons.map((item) => (
            <button
              key={item.label}
              onClick={() => {
                setActiveFilter(item.label);

                if (item.label === "All Categories") {
                  if (showWorkers) {
                    if (selectedService) {
                      fetchWorkers(selectedService.name, "", 1);
                    } else {
                      fetchWorkers("", "", 1);
                    }

                    setWorkerCity("");
                    setCityInput("");
                    setShowCityInput(false);
                  }
                } else if (!showWorkers) {
                  openAllWorkers(item.label);
                } else if (item.label === "Near Me") {
                  setShowCityInput(true);
                } else {
                  setShowCityInput(false);
                }
              }}
              className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold transition sm:px-5 sm:py-3 sm:text-sm lg:px-7 ${
                activeFilter === item.label
                  ? "bg-[#17324D] text-white"
                  : "border border-[#E5E7EB] bg-white text-[#22324A] hover:bg-[#F8FAFC]"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Search and View Toggle */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-[320px]">
            <Search
              size={18}
              className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search categories"
              className="h-12 w-full rounded-full border border-[#E5E7EB] bg-white pl-12 pr-4 text-sm outline-none focus:border-[#17324D]"
            />
          </div>

          <div className="flex w-fit overflow-hidden rounded-xl border border-[#E5E7EB]">
            <button
              onClick={() => setView("grid")}
              className={`p-3 ${
                view === "grid"
                  ? "bg-[#17324D] text-white"
                  : "bg-white text-[#22324A]"
              }`}
            >
              <LayoutGrid size={18} />
            </button>

            <button
              onClick={() => setView("list")}
              className={`p-3 ${
                view === "list"
                  ? "bg-[#17324D] text-white"
                  : "bg-white text-[#22324A]"
              }`}
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Categories Heading */}
      <div>
        <h2 className="text-2xl font-bold text-[#22324A] sm:text-[30px]">
          All Categories
        </h2>

        <p className="mt-2 text-sm text-[#7A8797] sm:text-base">
          Browse all available service categories
        </p>
      </div>

      {/* Loading */}
      {loading ? (
        <div className="flex h-48 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#17324D] border-t-transparent" />
            <p className="mt-4 text-sm text-slate-500">
              Loading services...
            </p>
          </div>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-10 text-center">
          <p className="text-sm text-red-600">{error}</p>

          <button
            onClick={() =>
              fetchServices(search, appliedCategory, appliedSort)
            }
            className="mt-4 rounded-full bg-[#17324D] px-6 py-2.5 text-sm font-semibold text-white"
          >
            Try Again
          </button>
        </div>
      ) : services.length === 0 ? (
        <div className="col-span-full py-16 text-center text-slate-500">
          No categories found.
        </div>
      ) : view === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3 xl:gap-6">
          {services.map((service) => (
            <div
              key={service._id}
              className="rounded-2xl border border-[#E8EDF2] bg-white p-5 shadow-sm transition hover:shadow-md sm:rounded-[26px] sm:p-6"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF5FB] text-[#17324D] sm:h-16 sm:w-16">
                {getServiceIcon(service.name)}
              </div>

              <h3 className="mt-5 text-center text-base font-semibold text-[#22324A] sm:text-lg">
                {service.name}
              </h3>

              <p className="mt-2 text-center text-sm text-[#7A8797]">
                {service.category}
              </p>

              <p className="mt-3 text-center text-sm text-slate-500">
                {service.description}
              </p>

              <div className="mt-4 flex items-center justify-center gap-2 text-sm text-[#2563EB]">
                <div className="h-2 w-2 rounded-full bg-[#2563EB]" />
                <span>
                  {service.popularityCount ?? 0} popularity points
                </span>
              </div>

              <button
                onClick={() => openWorkers(service)}
                className="mt-6 w-full rounded-full bg-[#17324D] py-3 text-sm font-semibold text-white transition hover:bg-[#22476D]"
              >
                View Workers
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {services.map((service) => (
            <div
              key={service._id}
              className="flex flex-col gap-4 rounded-2xl border border-[#E8EDF2] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6"
            >
              <div className="flex min-w-0 items-center gap-4 sm:gap-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#EEF5FB] text-[#17324D] sm:h-14 sm:w-14">
                  {getServiceIcon(service.name)}
                </div>

                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-[#22324A] sm:text-lg">
                    {service.name}
                  </h3>

                  <p className="text-sm text-[#7A8797]">
                    {service.category}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {service.description}
                  </p>

                  <p className="mt-1 text-sm text-[#2563EB]">
                    {service.popularityCount ?? 0} popularity points
                  </p>
                </div>
              </div>

              <button
                onClick={() => openWorkers(service)}
                className="w-full shrink-0 rounded-full bg-[#17324D] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#22476D] sm:w-auto"
              >
                View Workers
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Professionals Modal */}
      {showWorkers && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-6">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7">

            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-[#22324A] sm:text-2xl">
                  {selectedService
                    ? `${selectedService.name} Professionals`
                    : "All Professionals"}
                </h2>

                <p className="mt-1 text-sm text-[#7A8797]">
                  Browse professionals available on Crafftikloop.
                </p>

                {!workersLoading && (
                  <p className="mt-2 text-xs text-slate-400">
                    {workerTotal} professional(s) found
                  </p>
                )}
              </div>

              <button
                onClick={closeWorkers}
                className="rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={22} />
              </button>
            </div>

            {/* City Filter */}
            {showCityInput && (
              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <input
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") applyCityFilter();
                  }}
                  placeholder="Enter your city, e.g. Lagos"
                  className="h-12 flex-1 rounded-xl border border-[#E5E7EB] px-4 text-sm outline-none focus:border-[#17324D]"
                />

                <button
                  onClick={applyCityFilter}
                  disabled={!cityInput.trim() || workersLoading}
                  className="rounded-xl bg-[#17324D] px-6 py-3 text-sm font-semibold text-white hover:bg-[#22476D] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Apply City
                </button>
              </div>
            )}

            {workerCity && (
              <div className="mt-3 flex items-center gap-2 text-sm text-[#2563EB]">
                <MapPin size={15} />
                Showing professionals in {workerCity}
              </div>
            )}

            {/* Worker Loading */}
            {workersLoading ? (
              <div className="flex h-48 items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#17324D] border-t-transparent" />

                  <p className="mt-3 text-sm text-slate-500">
                    Loading professionals...
                  </p>
                </div>
              </div>
            ) : workersError ? (
              <div className="py-12 text-center">
                <p className="text-sm text-red-500">
                  {workersError}
                </p>

                <button
                  onClick={() =>
                    fetchWorkers(
                      selectedService?.name ?? "",
                      workerCity,
                      workerPage
                    )
                  }
                  className="mt-4 rounded-full bg-[#17324D] px-6 py-2 text-sm text-white"
                >
                  Try Again
                </button>
              </div>
            ) : visibleWorkers.length === 0 ? (
              <div className="py-16 text-center">
                <UserRound
                  size={40}
                  className="mx-auto text-slate-300"
                />

                <p className="mt-4 font-semibold text-[#22324A]">
                  {activeFilter === "Verified Only"
                    ? "No verified professionals found"
                    : "No professionals found"}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  Try another filter or location.
                </p>
              </div>
            ) : (
              <>
                {/* Worker Cards */}
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {visibleWorkers.map((worker) => (
                    <div
                      key={worker.profileId}
                      className="rounded-2xl border border-[#E8EDF2] p-5 transition hover:shadow-md"
                    >
                      <div className="flex items-center gap-3">
                        {worker.photoUrl ? (
                          <img
                            src={worker.photoUrl}
                            alt={worker.name}
                            className="h-14 w-14 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF5FB] text-[#17324D]">
                            <UserRound size={25} />
                          </div>
                        )}

                        <div className="min-w-0">
                          <h3 className="truncate font-semibold text-[#22324A]">
                            {worker.name}
                          </h3>

                          <p className="text-sm text-[#7A8797]">
                            {worker.title}
                          </p>
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="mt-4 flex flex-wrap gap-2">
                        {worker.verified && (
                          <span className="flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-600">
                            <BadgeCheck size={13} />
                            Verified
                          </span>
                        )}

                        {worker.isRecommended && (
                          <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-600">
                            Recommended
                          </span>
                        )}
                      </div>

                      <p className="mt-4 line-clamp-2 text-sm text-slate-500">
                        {worker.bio || "No biography available."}
                      </p>

                      {/* Worker Details */}
                      <div className="mt-4 space-y-2 text-sm text-[#7A8797]">
                        <p className="flex items-center gap-2">
                          <MapPin size={15} />
                          {worker.city || "Location unavailable"}
                        </p>

                        <p className="flex items-center gap-2">
                          <Star
                            size={15}
                            className="fill-yellow-400 text-yellow-400"
                          />
                          {worker.ratingAvg ?? 0} (
                          {worker.ratingCount ?? 0} reviews)
                        </p>

                        <p>
                          Rate: ₦
                          {(worker.rate ?? 0).toLocaleString()}
                        </p>
                      </div>

                      {/* Skills */}
                      {worker.skills?.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {worker.skills.slice(0, 3).map((skill) => (
                            <span
                              key={skill}
                              className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Pagination */}
                <div className="mt-7 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm text-slate-500">
                    Page {workerPage} of {workerTotalPages}
                  </p>

                  <div className="flex gap-2">
                    <button
                      disabled={workerPage <= 1}
                      onClick={() =>
                        fetchWorkers(
                          selectedService?.name ?? "",
                          workerCity,
                          workerPage - 1
                        )
                      }
                      className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Previous
                    </button>

                    <button
                      disabled={workerPage >= workerTotalPages}
                      onClick={() =>
                        fetchWorkers(
                          selectedService?.name ?? "",
                          workerCity,
                          workerPage + 1
                        )
                      }
                      className="rounded-lg border px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

    </section>
  );
}
