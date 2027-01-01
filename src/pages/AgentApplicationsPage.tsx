
import { useCallback, useEffect, useRef, useState } from "react";
import { FiEye, FiX, FiSearch } from "react-icons/fi";
import toast from "react-hot-toast";

import {
  getAgentApplications,
  getAgentApplicationById,
  approveAgentApplication,
  rejectAgentApplication,
} from "../services/agentApplications";

import type { AgentApplication } from "../types/agentApplications";

const APPLICATIONS_PER_PAGE = 20;

const getApplicantName = (application: AgentApplication) => {
  return (
    application.userId?.name ||
    application.userId?.email ||
    "Name unavailable"
  );
};

const getInitials = (application: AgentApplication) => {
  const name = application.userId?.name;

  if (name) {
    return name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  return application.userId?.email?.[0]?.toUpperCase() || "?";
};

const formatDate = (date?: string | null) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const formatDateTime = (date?: string | null) => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getStatusStyles = (status: string) => {
  switch (status) {
    case "approved":
      return "bg-green-100 text-green-700";
    case "rejected":
      return "bg-red-100 text-red-700";
    default:
      return "bg-amber-100 text-amber-700";
  }
};

const getReviewerName = (application: AgentApplication) => {
  if (
    typeof application.reviewedBy === "object" &&
    application.reviewedBy !== null
  ) {
    return application.reviewedBy.name || application.reviewedBy.email;
  }

  return application.reviewedBy || "Not reviewed";
};

export default function AgentApplicationPage() {
  const [applications, setApplications] = useState<AgentApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalApplications, setTotalApplications] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [selectedUser, setSelectedUser] =
    useState<AgentApplication | null>(null);

  const [selectedApplication, setSelectedApplication] =
    useState<AgentApplication | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const requestIdRef = useRef(0);

  const [selectedVerification, setSelectedVerification] =
    useState<AgentApplication | null>(null);

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch applications
  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);

      const response = await getAgentApplications(
        currentPage,
        APPLICATIONS_PER_PAGE
      );

      const data = response?.data;

      setApplications(data?.applications ?? []);
      setTotalApplications(data?.total ?? 0);
      setTotalPages(data?.totalPages ?? 1);
    } catch (error: any) {
      console.error("Failed to fetch applications:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to load agent applications."
      );
    } finally {
      setLoading(false);
    }
  }, [currentPage]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  // Fetch full application details when View is clicked
  const handleViewApplication = async (application: AgentApplication) => {
    const requestId = ++requestIdRef.current;

    setSelectedUser(application);
    setSelectedApplication(null);
    setDetailsError("");
    setDetailsLoading(true);

    try {
      const details = await getAgentApplicationById(application._id);

      // Ignore an older request if another application was opened.
      if (requestId !== requestIdRef.current) return;

      setSelectedApplication(details);
    } catch (error: any) {
      console.error("Failed to fetch application details:", error);

      if (requestId !== requestIdRef.current) return;

      setDetailsError(
        error?.response?.data?.message ||
          "Failed to load application details. Please try again."
      );
    } finally {
      if (requestId === requestIdRef.current) {
        setDetailsLoading(false);
      }
    }
  };

  const closeApplicantModal = () => {
    requestIdRef.current += 1;

    setSelectedUser(null);
    setSelectedApplication(null);
    setDetailsLoading(false);
    setDetailsError("");
  };

  // Search applications
  const filteredApplications = applications.filter((application) => {
    const term = search.toLowerCase().trim();

    if (!term) return true;

    return (
      getApplicantName(application).toLowerCase().includes(term) ||
      application.userId?.email?.toLowerCase().includes(term) ||
      application.userId?.phone?.toLowerCase().includes(term) ||
      application.city?.toLowerCase().includes(term) ||
      application.state?.toLowerCase().includes(term) ||
      application.experience?.toLowerCase().includes(term) ||
      application.category?.toLowerCase().includes(term)
    );
  });

  // Approve application
  const handleApprove = async (id: string) => {
    try {
      setActionLoading(true);

      await approveAgentApplication(id);

      toast.success("Application approved successfully.");

      await fetchApplications();

      if (selectedUser?._id === id) {
        closeApplicantModal();
      }
    } catch (error: any) {
      console.error("Failed to approve application:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to approve application."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Reject application
  const handleReject = async () => {
    if (!rejectReason.trim()) {
      toast.error("Please provide a reason for rejection.");
      return;
    }

    if (!selectedVerification) return;

    try {
      setActionLoading(true);

      await rejectAgentApplication(
        selectedVerification._id,
        rejectReason.trim()
      );

      toast.success("Application rejected successfully.");

      setShowRejectModal(false);
      setRejectReason("");
      setSelectedVerification(null);

      await fetchApplications();
    } catch (error: any) {
      console.error("Failed to reject application:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to reject application."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const startItem =
    totalApplications === 0
      ? 0
      : (currentPage - 1) * APPLICATIONS_PER_PAGE + 1;

  const endItem = Math.min(
    currentPage * APPLICATIONS_PER_PAGE,
    totalApplications
  );

  if (loading) {
    return (
      <div className="flex h-[75vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#17324D] border-t-transparent" />

          <p className="mt-5 text-lg text-slate-500">
            Loading applications...
          </p>
        </div>
      </div>
    );
  }

  return (
    <section className="min-w-0 space-y-6">
      {/* Page Heading */}
      <div>
        <h1 className="text-3xl font-bold text-[#24364B] sm:text-[48px]">
          Agent Applications
        </h1>

        <p className="mt-2 text-base text-slate-500 sm:text-lg">
          Review applications from users requesting agent status.
        </p>
      </div>

      <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:rounded-[36px]">
        {/* Search */}
        <div className="border-b border-slate-200 p-4 sm:p-5">
          <div className="relative w-full">
            <FiSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" />

            <input
              type="text"
              placeholder="Search applicant..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-12 w-full rounded-full border border-slate-300 bg-white pl-12 pr-5 text-sm text-[#24364B] outline-none placeholder:text-slate-400 focus:border-slate-400 sm:h-14 sm:pl-14 sm:text-base"
            />
          </div>
        </div>

        {/* Mobile Application Cards */}
        <div className="space-y-4 p-4 md:hidden">
          {filteredApplications.map((item) => (
            <div
              key={item._id}
              className="rounded-2xl border border-slate-200 p-4"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
                  {getInitials(item)}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="break-words font-semibold text-slate-800">
                    {getApplicantName(item)}
                  </p>

                  <p className="break-all text-sm text-slate-500">
                    {item.userId?.email}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Category
                  </p>

                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {item.category || "—"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Applied
                  </p>

                  <p className="mt-1 text-sm text-slate-600">
                    {formatDate(item.createdAt)}
                  </p>
                </div>

                <div className="col-span-2">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Experience
                  </p>

                  <p className="mt-1 break-words text-sm text-slate-700">
                    {item.experience || "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    Status
                  </p>

                  <span
                    className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusStyles(
                      item.status
                    )}`}
                  >
                    • {item.status}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  onClick={() => handleViewApplication(item)}
                  className="flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <FiEye />
                  View
                </button>

                {item.status === "pending" && (
                  <>
                    <button
                      disabled={actionLoading}
                      onClick={() => {
                        setSelectedVerification(item);
                        setRejectReason("");
                        setShowRejectModal(true);
                      }}
                      className="rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                      Reject
                    </button>

                    <button
                      disabled={actionLoading}
                      onClick={() => handleApprove(item._id)}
                      className="rounded-full bg-[#0F4C75] px-4 py-2 text-sm font-medium text-white hover:bg-[#0c3e61] disabled:opacity-50"
                    >
                      Approve
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}

          {filteredApplications.length === 0 && (
            <p className="py-10 text-center text-slate-500">
              No applications found.
            </p>
          )}
        </div>

        {/* Desktop Applications Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[950px]">
            <thead>
              <tr className="border-b border-slate-200 text-left text-xs uppercase tracking-wider text-slate-400">
                <th className="px-6 py-6">Applicant</th>
                <th className="px-6 py-6">Category</th>
                <th className="px-6 py-6">Experience</th>
                <th className="px-6 py-6">Applied</th>
                <th className="px-6 py-6">Status</th>
                <th className="px-6 py-6 text-right">Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredApplications.map((item) => (
                <tr
                  key={item._id}
                  className="border-b border-slate-100 transition hover:bg-slate-50/50"
                >
                  <td className="px-6 py-7">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-emerald-700">
                        {getInitials(item)}
                      </div>

                      <div className="min-w-0">
                        <p className="break-words font-medium text-slate-800">
                          {getApplicantName(item)}
                        </p>

                        <p className="break-all text-xs text-slate-400">
                          {item.userId?.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-7 text-slate-700">
                    {item.category || "—"}
                  </td>

                  <td className="max-w-[280px] px-6 py-7">
                    <p className="line-clamp-2 text-sm leading-6 text-slate-600">
                      {item.experience || "Not provided"}
                    </p>
                  </td>

                  <td className="whitespace-nowrap px-6 py-7 text-slate-600">
                    {formatDate(item.createdAt)}
                  </td>

                  <td className="px-6 py-7">
                    <span
                      className={`inline-flex items-center rounded-full px-4 py-1 text-sm font-medium capitalize ${getStatusStyles(
                        item.status
                      )}`}
                    >
                      • {item.status}
                    </span>
                  </td>

                  <td className="px-6 py-7">
                    <div className="flex items-center justify-end gap-3">
                      <button
                        onClick={() => handleViewApplication(item)}
                        className="flex items-center gap-2 font-medium text-slate-600 hover:text-slate-900"
                      >
                        <FiEye />
                        View
                      </button>

                      {item.status === "pending" && (
                        <>
                          <button
                            disabled={actionLoading}
                            onClick={() => {
                              setSelectedVerification(item);
                              setRejectReason("");
                              setShowRejectModal(true);
                            }}
                            className="rounded-full border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                          >
                            Reject
                          </button>

                          <button
                            disabled={actionLoading}
                            onClick={() => handleApprove(item._id)}
                            className="rounded-full bg-[#0F4C75] px-5 py-2 text-sm font-medium text-white hover:bg-[#0c3e61] disabled:opacity-50"
                          >
                            Approve
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}

              {filteredApplications.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-14 text-center text-slate-500"
                  >
                    No applications found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-4 border-t border-slate-200 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p className="text-sm text-slate-500">
            Showing{" "}
            <span className="font-semibold text-slate-700">
              {search.trim()
                ? filteredApplications.length
                : startItem === 0
                  ? 0
                  : `${startItem}–${endItem}`}
            </span>{" "}
            {search.trim()
              ? "matching applications on this page"
              : "of"}{" "}
            {!search.trim() && (
              <>
                <span className="font-semibold text-slate-700">
                  {totalApplications}
                </span>{" "}
                applications
              </>
            )}
          </p>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <button
              onClick={() => setCurrentPage((page) => page - 1)}
              disabled={currentPage <= 1}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="whitespace-nowrap text-sm font-medium text-slate-600">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((page) => page + 1)}
              disabled={currentPage >= totalPages}
              className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>

      {/* Reject Application Modal */}
      {showRejectModal && selectedVerification && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-x-hidden overflow-y-auto bg-black/40 px-3 py-5 backdrop-blur-sm sm:px-4"
          onClick={() => {
            if (!actionLoading) {
              setShowRejectModal(false);
              setRejectReason("");
              setSelectedVerification(null);
            }
          }}
        >
          <div
            className="my-auto w-full min-w-0 max-w-[790px] overflow-x-hidden rounded-2xl bg-white p-5 shadow-2xl sm:rounded-[32px] sm:p-10 lg:p-12"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="break-words text-3xl font-bold text-black sm:text-[48px]">
              Reject Application
            </h2>

            <p className="mt-4 break-words text-base text-slate-600 sm:text-xl">
              {getApplicantName(selectedVerification)}'s application will
              be rejected.
            </p>

            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Reason for rejection..."
              className="mt-8 block h-36 w-full min-w-0 resize-none rounded-2xl bg-slate-50 p-4 text-base outline-none focus:ring-2 focus:ring-[#0F4C75] sm:mt-10 sm:h-[180px] sm:rounded-[24px] sm:p-8"
            />

            <div className="mt-6 flex flex-col-reverse justify-end gap-3 sm:mt-10 sm:flex-row sm:gap-6">
              <button
                disabled={actionLoading}
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectReason("");
                  setSelectedVerification(null);
                }}
                className="rounded-xl border border-slate-300 px-8 py-3 text-sm disabled:opacity-50 sm:rounded-[20px] sm:px-12 sm:py-4 sm:text-base"
              >
                Cancel
              </button>

              <button
                disabled={actionLoading}
                onClick={handleReject}
                className="rounded-xl bg-red-600 px-8 py-3 text-sm text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:rounded-[20px] sm:px-12 sm:py-4 sm:text-base"
              >
                {actionLoading ? "Processing..." : "Reject"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Agent Info Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center overflow-x-hidden overflow-y-auto bg-black/40 px-3 py-5 backdrop-blur-sm sm:px-4"
          onClick={closeApplicantModal}
        >
          <div
            className="relative my-auto w-full min-w-0 max-w-[560px] max-h-[90dvh] overflow-x-hidden overflow-y-auto rounded-[24px] bg-white px-5 py-7 shadow-2xl sm:px-8 sm:py-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closeApplicantModal}
              aria-label="Close applicant details"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full text-2xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 sm:right-6 sm:top-6"
            >
              <FiX />
            </button>

            <h2 className="px-8 text-center text-3xl font-bold text-[#24364B] sm:text-4xl">
              Agent Info
            </h2>

            {/* Loading State */}
            {detailsLoading && (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="h-11 w-11 animate-spin rounded-full border-4 border-[#17324D] border-t-transparent" />

                <p className="mt-5 text-sm text-slate-500">
                  Loading application details...
                </p>
              </div>
            )}

            {/* Error State */}
            {!detailsLoading && detailsError && (
              <div className="py-12 text-center">
                <p className="text-sm text-red-600">{detailsError}</p>

                <button
                  onClick={() => handleViewApplication(selectedUser)}
                  className="mt-5 rounded-full bg-[#0F4C75] px-6 py-2.5 text-sm font-medium text-white hover:bg-[#0c3e61]"
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Application Details */}
            {!detailsLoading && !detailsError && selectedApplication && (
              <>
                <div className="mt-7 flex justify-center">
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-slate-200 text-3xl font-bold text-slate-700 sm:h-28 sm:w-28 sm:text-4xl">
                    {getInitials(selectedApplication)}
                  </div>
                </div>

                <h3 className="mt-5 break-words text-center text-xl font-bold text-[#24364B] sm:text-2xl">
                  {getApplicantName(selectedApplication)}
                </h3>

                <div className="mt-8 grid min-w-0 grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-2">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Email Address
                    </p>

                    <p className="mt-2 break-all text-sm text-slate-700 sm:text-base">
                      {selectedApplication.userId?.email || "Not provided"}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Phone
                    </p>

                    <p className="mt-2 break-words text-sm text-slate-700 sm:text-base">
                      {selectedApplication.userId?.phone || "Not provided"}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Location
                    </p>

                    <p className="mt-2 break-words text-sm capitalize text-slate-700 sm:text-base">
                      {[selectedApplication.city, selectedApplication.state]
                        .filter(Boolean)
                        .join(", ") || "Not provided"}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Category
                    </p>

                    <p className="mt-2 break-words text-sm text-slate-700 sm:text-base">
                      {selectedApplication.category || "Not provided"}
                    </p>
                  </div>

                  <div className="min-w-0 sm:col-span-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Experience
                    </p>

                    <p className="mt-2 break-words text-sm leading-6 text-slate-700 sm:text-base">
                      {selectedApplication.experience || "Not provided"}
                    </p>
                  </div>

                  <div className="min-w-0 sm:col-span-2">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Why do you want to be an Agent?
                    </p>

                    <p className="mt-2 break-words text-sm leading-6 text-slate-700 sm:text-base">
                      {selectedApplication.whyYouWantToBeAgent ||
                        "Not provided"}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Date Applied
                    </p>

                    <p className="mt-2 text-sm text-slate-700 sm:text-base">
                      {formatDateTime(selectedApplication.createdAt)}
                    </p>
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Application Status
                    </p>

                    <span
                      className={`mt-2 inline-flex rounded-full px-4 py-1 text-sm font-medium capitalize ${getStatusStyles(
                        selectedApplication.status
                      )}`}
                    >
                      {selectedApplication.status}
                    </span>
                  </div>

                  {selectedApplication.reviewedAt && (
                    <div className="min-w-0 sm:col-span-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Reviewed At
                      </p>

                      <p className="mt-2 text-sm text-slate-700 sm:text-base">
                        {formatDateTime(selectedApplication.reviewedAt)}
                      </p>
                    </div>
                  )}

                  {selectedApplication.reviewedBy && (
                    <div className="min-w-0 sm:col-span-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Reviewed By
                      </p>

                      <p className="mt-2 break-words text-sm text-slate-700 sm:text-base">
                        {getReviewerName(selectedApplication)}
                      </p>

                      {typeof selectedApplication.reviewedBy === "object" &&
                        selectedApplication.reviewedBy.email && (
                          <p className="mt-1 break-all text-sm text-slate-500">
                            {selectedApplication.reviewedBy.email}
                          </p>
                        )}
                    </div>
                  )}

                  {selectedApplication.reviewNote && (
                    <div className="min-w-0 sm:col-span-2">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Review Note
                      </p>

                      <p className="mt-2 break-words text-sm leading-6 text-slate-700 sm:text-base">
                        {selectedApplication.reviewNote}
                      </p>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
