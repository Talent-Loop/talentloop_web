
import { useEffect, useMemo, useState } from "react";
import { Eye, ChevronLeft, ChevronRight } from "lucide-react";

import {
  getWalletDeposits,
  approveWalletDeposit,
  rejectWalletDeposit,
} from "../services/walletDeposits";

import type { WalletDeposit } from "../types/walletDeposits";

type DepositStatus = "all" | "pending" | "approved" | "rejected";

const PAGE_SIZE = 10;

export default function WalletDepositsPage() {
  const [deposits, setDeposits] = useState<WalletDeposit[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<DepositStatus>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const [showRejectModal, setShowRejectModal] = useState(false);
  const [showProofModal, setShowProofModal] = useState(false);

  const [selectedDeposit, setSelectedDeposit] =
    useState<WalletDeposit | null>(null);

  const [rejectReason, setRejectReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [fetchError, setFetchError] = useState("");

  const fetchDeposits = async (showLoader = true) => {
    try {
      if (showLoader) setLoading(true);

      setFetchError("");

      const response = await getWalletDeposits();
      const transactions = response.data?.data?.transactions;

      if (!Array.isArray(transactions)) {
        throw new Error("Unexpected wallet deposits response.");
      }

      setDeposits(transactions);
    } catch (error: any) {
      console.error("Failed to fetch deposits:", {
        status: error.response?.status,
        message: error.response?.data,
        url: error.config?.url,
      });

      setFetchError(
        error.response?.data?.message ||
          error.message ||
          "Failed to load wallet deposits."
      );
    } finally {
      if (showLoader) setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeposits();
  }, []);

  // Reset pagination when search or status filter changes.
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const filteredDeposits = useMemo(() => {
    const term = search.trim().toLowerCase();

    return deposits.filter((deposit) => {
      const name = deposit.userId?.name || "";
      const email = deposit.userId?.email || "";

      const matchesSearch =
        !term ||
        name.toLowerCase().includes(term) ||
        email.toLowerCase().includes(term) ||
        (deposit.pendingReference || "").toLowerCase().includes(term) ||
        (deposit.paystackReference || "").toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "all" || deposit.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [deposits, search, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredDeposits.length / PAGE_SIZE)
  );

  const paginatedDeposits = useMemo(() => {
    const startIndex = (currentPage - 1) * PAGE_SIZE;

    return filteredDeposits.slice(startIndex, startIndex + PAGE_SIZE);
  }, [filteredDeposits, currentPage]);

  // Keep the current page valid if records are removed after an action.
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const handleApprove = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to approve this wallet deposit?"
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);
      setActionError("");

      await approveWalletDeposit(id);

      alert("Deposit approved successfully!");

      await fetchDeposits(false);
    } catch (error: any) {
      console.error("WALLET APPROVE ERROR:", {
        status: error.response?.status,
        message: error.response?.data,
        url: error.config?.url,
        method: error.config?.method,
      });

      const message =
        error.response?.data?.message || "Failed to approve deposit.";

      setActionError(message);
      alert(message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedDeposit) return;

    if (!rejectReason.trim()) {
      setActionError("Please provide a reason for rejection.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");

      await rejectWalletDeposit(
        selectedDeposit._id,
        rejectReason.trim()
      );

      alert("Deposit rejected successfully!");

      setShowRejectModal(false);
      setRejectReason("");
      setSelectedDeposit(null);

      await fetchDeposits(false);
    } catch (error: any) {
      console.error("WALLET REJECT ERROR:", {
        status: error.response?.status,
        message: error.response?.data,
        url: error.config?.url,
        method: error.config?.method,
      });

      const message =
        error.response?.data?.message || "Failed to reject deposit.";

      setActionError(message);
      alert(message);
    } finally {
      setActionLoading(false);
    }
  };

  const openProofModal = (deposit: WalletDeposit) => {
    setSelectedDeposit(deposit);
    setShowProofModal(true);
  };

  const openRejectModal = (deposit: WalletDeposit) => {
    setSelectedDeposit(deposit);
    setRejectReason("");
    setActionError("");
    setShowRejectModal(true);
  };

  const closeProofModal = () => {
    setShowProofModal(false);
    setSelectedDeposit(null);
  };

  const closeRejectModal = () => {
    if (actionLoading) return;

    setShowRejectModal(false);
    setRejectReason("");
    setSelectedDeposit(null);
    setActionError("");
  };

  const getInitials = (name?: string) => {
    if (!name) return "NA";

    return name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  const getStatusStyle = (status: WalletDeposit["status"]) => {
    switch (status) {
      case "approved":
        return "bg-emerald-100 text-emerald-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  const formatAmount = (amount?: number) =>
    `₦${(amount || 0).toLocaleString("en-NG")}`;

  const formatDate = (date?: string) =>
    date ? new Date(date).toLocaleDateString() : "N/A";

  if (loading) {
    return (
      <div className="flex h-[75vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-[#17324D] border-t-transparent" />
          <p className="mt-5 text-lg text-slate-500">
            Loading wallet deposits...
          </p>
        </div>
      </div>
    );
  }

  return (
    <section className="min-w-0 space-y-6 sm:space-y-8">
      {/* PAGE HEADER */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl lg:text-[40px]">
          Wallet Deposits
        </h1>

        <p className="mt-1 text-sm text-slate-500 sm:text-lg">
          Review and manage wallet deposit payments
        </p>
      </div>

      {/* FETCH ERROR */}
      {fetchError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <p>{fetchError}</p>

          <button
            onClick={() => fetchDeposits()}
            className="font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* ACTION ERROR */}
      {actionError && !showRejectModal && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {actionError}
        </div>
      )}

      {/* DEPOSITS CONTAINER */}
      <div className="min-w-0 overflow-hidden rounded-[24px] border border-slate-200 bg-white sm:rounded-[32px]">
        {/* SEARCH AND FILTERS */}
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:p-5 md:flex-row">
          <input
            type="text"
            placeholder="Search by user, email or reference"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-12 min-w-0 flex-1 rounded-full border border-slate-300 px-5 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-[#0F4C75] sm:h-14 sm:px-6 sm:text-base"
          />

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as DepositStatus)
            }
            className="h-12 w-full rounded-full border border-slate-300 bg-white px-5 text-sm text-slate-700 outline-none focus:border-[#0F4C75] sm:h-14 md:w-52"
          >
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* MOBILE DEPOSIT CARDS */}
        <div className="space-y-4 p-4 md:hidden">
          {paginatedDeposits.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500">
              {search || statusFilter !== "all"
                ? "No deposits match your filters."
                : "No deposits found."}
            </p>
          ) : (
            paginatedDeposits.map((deposit) => (
              <article
                key={deposit._id}
                className="rounded-2xl border border-slate-200 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-slate-700">
                      {getInitials(deposit.userId?.name)}
                    </div>

                    <div className="min-w-0">
                      <p className="break-words font-semibold text-slate-700">
                        {deposit.userId?.name || "Unknown user"}
                      </p>

                      <p className="break-all text-xs text-slate-400">
                        {deposit.userId?.email || "No email"}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium capitalize ${getStatusStyle(
                      deposit.status
                    )}`}
                  >
                    {deposit.status}
                  </span>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                  <div>
                    <p className="text-xs text-slate-400">Amount</p>
                    <p className="mt-1 text-lg font-semibold text-slate-800">
                      {formatAmount(deposit.amount)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">Submitted</p>
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      {formatDate(deposit.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                  <button
                    onClick={() => openProofModal(deposit)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-full border border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <Eye size={17} />
                    Proof
                  </button>

                  {deposit.status === "pending" && (
                    <>
                      <button
                        onClick={() => openRejectModal(deposit)}
                        disabled={actionLoading}
                        className="flex-1 rounded-full border border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Reject
                      </button>

                      <button
                        onClick={() => handleApprove(deposit._id)}
                        disabled={actionLoading}
                        className="flex-1 rounded-full bg-[#0F4C75] px-3 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {actionLoading ? "Processing..." : "Approve"}
                      </button>
                    </>
                  )}
                </div>
              </article>
            ))
          )}
        </div>

        {/* DESKTOP TABLE */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200">
                <th className="px-8 py-6 text-left text-sm font-semibold uppercase tracking-wide text-slate-400">
                  User
                </th>
                <th className="px-8 py-6 text-left text-sm font-semibold uppercase tracking-wide text-slate-400">
                  Amount
                </th>
                <th className="px-8 py-6 text-left text-sm font-semibold uppercase tracking-wide text-slate-400">
                  Submitted
                </th>
                <th className="px-8 py-6 text-left text-sm font-semibold uppercase tracking-wide text-slate-400">
                  Status
                </th>
                <th className="px-8 py-6 text-center text-sm font-semibold uppercase tracking-wide text-slate-400">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody>
              {paginatedDeposits.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-slate-500"
                  >
                    {search || statusFilter !== "all"
                      ? "No deposits match your filters."
                      : "No deposits found."}
                  </td>
                </tr>
              ) : (
                paginatedDeposits.map((deposit) => (
                  <tr
                    key={deposit._id}
                    className="border-b border-slate-100 last:border-none"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-semibold text-slate-700">
                          {getInitials(deposit.userId?.name)}
                        </div>

                        <div>
                          <p className="font-medium text-slate-700">
                            {deposit.userId?.name || "Unknown user"}
                          </p>
                          <p className="text-sm text-slate-400">
                            {deposit.userId?.email || "No email"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-8 py-6 text-lg text-slate-600">
                      {formatAmount(deposit.amount)}
                    </td>

                    <td className="px-8 py-6 text-lg text-slate-600">
                      {formatDate(deposit.createdAt)}
                    </td>

                    <td className="px-8 py-6">
                      <span
                        className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-medium capitalize ${getStatusStyle(
                          deposit.status
                        )}`}
                      >
                        {deposit.status}
                      </span>
                    </td>

                    <td className="px-8 py-6">
                      <div className="flex items-center justify-center gap-3">
                        <button
                          onClick={() => openProofModal(deposit)}
                          className="flex items-center gap-2 text-slate-600 hover:text-slate-900"
                        >
                          <Eye size={18} />
                          <span>Proof</span>
                        </button>

                        {deposit.status === "pending" && (
                          <>
                            <button
                              onClick={() => openRejectModal(deposit)}
                              disabled={actionLoading}
                              className="rounded-full border border-slate-300 px-6 py-2 font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              Reject
                            </button>

                            <button
                              onClick={() => handleApprove(deposit._id)}
                              disabled={actionLoading}
                              className="rounded-full bg-[#0F4C75] px-6 py-2 font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {actionLoading ? "Processing..." : "Approve"}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        {filteredDeposits.length > 0 && (
          <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <p className="text-center text-sm text-slate-500 sm:text-left">
              Showing{" "}
              <span className="font-semibold text-slate-700">
                {(currentPage - 1) * PAGE_SIZE + 1}
              </span>
              {" - "}
              <span className="font-semibold text-slate-700">
                {Math.min(currentPage * PAGE_SIZE, filteredDeposits.length)}
              </span>
              {" of "}
              <span className="font-semibold text-slate-700">
                {filteredDeposits.length}
              </span>{" "}
              deposits
            </p>

            <div className="flex items-center justify-center gap-3">
              <button
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                disabled={currentPage === 1}
                className="flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span className="text-sm font-medium text-slate-600">
                {currentPage} / {totalPages}
              </span>

              <button
                onClick={() =>
                  setCurrentPage((page) =>
                    Math.min(totalPages, page + 1)
                  )
                }
                disabled={currentPage === totalPages}
                className="flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* REJECT MODAL */}
      {showRejectModal && selectedDeposit && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/40 p-3 backdrop-blur-sm sm:p-5">
          <div className="relative my-auto w-full max-w-[700px] rounded-[24px] bg-white p-5 shadow-xl sm:rounded-[32px] sm:p-8 lg:p-10">
            <button
              onClick={closeRejectModal}
              disabled={actionLoading}
              className="absolute right-5 top-5 text-2xl text-slate-400 hover:text-slate-700 disabled:opacity-50"
            >
              ✕
            </button>

            <h2 className="pr-8 text-2xl font-bold text-slate-900 sm:text-3xl lg:text-4xl">
              Reject Deposit
            </h2>

            <p className="mt-3 text-sm text-slate-500 sm:text-base lg:text-lg">
              Reject deposit from{" "}
              <span className="font-semibold">
                {selectedDeposit.userId?.name || "Unknown user"}
              </span>
            </p>

            {actionError && (
              <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {actionError}
              </p>
            )}

            <textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Reason for rejection..."
              disabled={actionLoading}
              className="mt-6 h-32 w-full resize-none rounded-2xl border border-slate-300 p-4 text-sm outline-none focus:border-[#0F4C75] disabled:bg-slate-50 sm:mt-8 sm:h-40 sm:p-5"
            />

            <div className="mt-6 flex flex-col-reverse gap-3 sm:mt-8 sm:flex-row sm:justify-end sm:gap-4">
              <button
                onClick={closeRejectModal}
                disabled={actionLoading}
                className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-medium disabled:opacity-50 sm:px-8"
              >
                Cancel
              </button>

              <button
                onClick={handleReject}
                disabled={actionLoading}
                className="rounded-xl bg-red-600 px-6 py-3 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 sm:px-8"
              >
                {actionLoading ? "Rejecting..." : "Reject Deposit"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAYMENT PROOF MODAL */}
      {showProofModal && selectedDeposit && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-black/40 p-3 backdrop-blur-sm sm:p-5">
          <div className="relative my-auto max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-[24px] bg-white p-5 shadow-xl sm:rounded-[32px] sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Payment Proof
              </h2>

              <button
                onClick={closeProofModal}
                className="shrink-0 rounded-full p-2 text-slate-500 hover:bg-slate-100"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 space-y-6 sm:mt-8">
              <div className="grid grid-cols-1 gap-5 rounded-2xl bg-slate-50 p-4 sm:grid-cols-2 sm:gap-6 sm:p-6">
                <div>
                  <p className="text-sm text-slate-500">User</p>
                  <p className="mt-1 break-words font-semibold text-slate-800">
                    {selectedDeposit.userId?.name || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Email</p>
                  <p className="mt-1 break-all font-semibold text-slate-800">
                    {selectedDeposit.userId?.email || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Amount</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {formatAmount(selectedDeposit.amount)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Status</p>
                  <p className="mt-1 font-semibold capitalize text-slate-800">
                    {selectedDeposit.status}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Submitted</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {formatDate(selectedDeposit.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Reference</p>
                  <p className="mt-1 break-all font-semibold text-slate-800">
                    {selectedDeposit.pendingReference || "N/A"}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="mb-4 text-lg font-semibold text-slate-900 sm:text-xl">
                  Payment Receipt
                </h3>

                {selectedDeposit.proofImageUrl ? (
                  <img
                    src={selectedDeposit.proofImageUrl}
                    alt="Payment Proof"
                    className="max-h-[450px] w-full rounded-2xl object-contain sm:max-h-[600px]"
                  />
                ) : (
                  <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-slate-300 text-sm text-slate-500 sm:h-80">
                    No proof uploaded
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
