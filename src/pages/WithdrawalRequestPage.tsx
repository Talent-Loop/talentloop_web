
import { useCallback, useEffect, useState } from "react";
import {
  FiCreditCard,
  FiDollarSign,
  FiCheckCircle,
  FiXCircle,
  FiFilter,
  FiDownload,
  FiChevronDown,
  FiRefreshCw,
} from "react-icons/fi";

import StatCard from "../components/StatCard";

import {
  getAdminWithdrawals,
  getWithdrawalAgents,
  exportAdminWithdrawals,
} from "../services/withdrawals";

import type {
  WithdrawalAgent,
  WithdrawalRecord,
  WithdrawalSummary,
  WithdrawalStatus,
} from "../types/withdrawals";

interface Filters {
  agentId: string;
  from: string;
  to: string;
  status: "" | WithdrawalStatus;
}

const initialFilters: Filters = {
  agentId: "",
  from: "",
  to: "",
  status: "pending",
};

const emptySummary: WithdrawalSummary = {
  totalAmount: 0,
  completedAmount: 0,
  pendingAmount: 0,
  failedAmount: 0,
};

// Safely read a field without assuming the backend record structure.
const getValue = (
  record: WithdrawalRecord,
  paths: string[]
): unknown => {
  for (const path of paths) {
    const value = path
      .split(".")
      .reduce<unknown>((current, key) => {
        if (
          current &&
          typeof current === "object" &&
          key in current
        ) {
          return (current as Record<string, unknown>)[key];
        }

        return undefined;
      }, record);

    if (value !== undefined && value !== null && value !== "") {
      return value;
    }
  }

  return undefined;
};

const getText = (value: unknown): string => {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  return "";
};

const formatCurrency = (value: number) =>
  `₦${Number(value || 0).toLocaleString("en-NG")}`;

const formatLagosDate = (value: unknown) => {
  const dateValue = getText(value);

  if (!dateValue) return "—";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Lagos",
  }).format(date);
};

export default function WithdrawalRequestPage() {
  const [withdrawals, setWithdrawals] = useState<WithdrawalRecord[]>([]);
  const [agents, setAgents] = useState<WithdrawalAgent[]>([]);

  const [summary, setSummary] =
    useState<WithdrawalSummary>(emptySummary);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const limit = 20;

  const [loading, setLoading] = useState(true);
  const [agentsLoading, setAgentsLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const [error, setError] = useState("");
  const [agentsError, setAgentsError] = useState("");
  const [exportError, setExportError] = useState("");

  const [showFilters, setShowFilters] = useState(false);

  const [draftFilters, setDraftFilters] =
    useState<Filters>(initialFilters);

  const [filters, setFilters] =
    useState<Filters>(initialFilters);

  // Load agent filter options.
  const fetchAgents = useCallback(async () => {
    try {
      setAgentsLoading(true);
      setAgentsError("");

      const response = await getWithdrawalAgents();

      setAgents(response.data || []);
    } catch (error) {
      console.error("Failed to fetch withdrawal agents:", error);
      setAgentsError("Unable to load agents.");
    } finally {
      setAgentsLoading(false);
    }
  }, []);

  // Load withdrawal records and summary.
  const fetchWithdrawals = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAdminWithdrawals({
        page,
        limit,
        ...(filters.agentId && { agentId: filters.agentId }),
        ...(filters.from && { from: filters.from }),
        ...(filters.to && { to: filters.to }),
        ...(filters.status && { status: filters.status }),
      });

      const data = response.data;

      setWithdrawals(data?.items || []);
      setSummary(data?.summary || emptySummary);
      setTotal(data?.total || 0);
      setTotalPages(data?.totalPages || 0);
    } catch (error) {
      console.error("Failed to fetch withdrawals:", error);
      setError("Unable to load withdrawal requests. Please try again.");

      setWithdrawals([]);
      setSummary(emptySummary);
      setTotal(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    fetchAgents();
  }, [fetchAgents]);

  useEffect(() => {
    fetchWithdrawals();
  }, [fetchWithdrawals]);

  // Apply filters.
  const handleApplyFilters = () => {
    if (draftFilters.from && draftFilters.to) {
      if (draftFilters.from > draftFilters.to) {
        setError("The start date cannot be later than the end date.");
        return;
      }
    }

    setError("");
    setFilters(draftFilters);
    setPage(1);
    setShowFilters(false);
  };

  // Reset filters.
  const handleResetFilters = () => {
    setDraftFilters(initialFilters);
    setFilters(initialFilters);
    setPage(1);
    setShowFilters(false);
  };

  // Export using the backend CSV endpoint.
  const handleExport = async () => {
    try {
      setExporting(true);
      setExportError("");

      const blob = await exportAdminWithdrawals({
        ...(filters.from && { from: filters.from }),
        ...(filters.to && { to: filters.to }),
        ...(filters.status && { status: filters.status }),
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `Withdrawal_Requests_${new Date()
        .toISOString()
        .split("T")[0]}.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to export withdrawals:", error);
      setExportError("Unable to export withdrawals. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  const getAgentName = (item: WithdrawalRecord) => {
    const directName = getText(
      getValue(item, [
        "agentName",
        "agent.name",
        "user.name",
        "userId.name",
        "agentId.name",
      ])
    );

    if (directName) return directName;

    const agentId = getText(
      getValue(item, [
        "agentId",
        "agent.id",
        "userId",
      ])
    );

    const matchedAgent = agents.find(
      (agent) => agent.id === agentId
    );

    return matchedAgent?.name || "Unknown Agent";
  };

  const getAmount = (item: WithdrawalRecord) => {
    const value = getValue(item, [
      "amount",
      "withdrawalAmount",
      "requestedAmount",
    ]);

    const amount = Number(value);

    return Number.isFinite(amount) ? amount : 0;
  };

  const getStatus = (item: WithdrawalRecord) =>
    getText(getValue(item, ["status"])).toLowerCase();

  const getStatusLabel = (item: WithdrawalRecord) => {
    const backendLabel = getText(
      getValue(item, ["statusLabel", "displayLabel", "displayStatus"])
    );

    if (backendLabel) return backendLabel;

    const status = getStatus(item);

    if (status === "pending") return "Pending";
    if (status === "paid") return "Paid";
    if (status === "failed") return "Failed";

    return status || "Unknown";
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-700";

      case "paid":
        return "bg-green-100 text-green-700";

      case "failed":
        return "bg-red-100 text-red-600";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const getRequestedAt = (item: WithdrawalRecord) =>
    getValue(item, ["requestedAt"]);

  const getBankDetails = (item: WithdrawalRecord) => {
    const bank = getText(
      getValue(item, [
        "bankName",
        "bankAccount.bankName",
        "bankAccount.bank",
      ])
    );

    const accountName = getText(
      getValue(item, [
        "accountName",
        "bankAccount.accountName",
      ])
    );

    const accountNumber = getText(
      getValue(item, [
        "accountNumber",
        "bankAccount.accountNumber",
      ])
    );

    const details = [bank, accountName, accountNumber].filter(Boolean);

    return details.length ? details.join(" · ") : "—";
  };

  const getRecordId = (item: WithdrawalRecord, index: number) =>
    getText(getValue(item, ["_id", "id"])) || `withdrawal-${index}`;

  const stats = [
    {
      title: "Total Withdrawals",
      value: formatCurrency(summary.totalAmount),
      label: "",
      Icon: FiCreditCard,
    },
    {
      title: "Pending Amount",
      value: formatCurrency(summary.pendingAmount),
      label: "",
      Icon: FiDollarSign,
    },
    {
      title: "Completed Amount",
      value: formatCurrency(summary.completedAmount),
      label: "",
      Icon: FiCheckCircle,
    },
    {
      title: "Failed Amount",
      value: formatCurrency(summary.failedAmount),
      label: "",
      Icon: FiXCircle,
    },
  ];

  const firstRecord = total === 0 ? 0 : (page - 1) * limit + 1;
  const lastRecord = Math.min(page * limit, total);

  return (
    <section className="min-w-0 space-y-6 sm:space-y-7">
      {/* PAGE HEADER */}
      <h1 className="text-2xl font-bold text-[#22324A] sm:text-3xl lg:text-[42px]">
        Withdrawal Request
      </h1>

      {/* SUMMARY CARDS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        {stats.map((item) => (
          <StatCard
            key={item.title}
            title={item.title}
            value={loading ? "Loading..." : item.value}
            label={item.label}
            Icon={item.Icon}
          />
        ))}
      </div>

      {/* FILTERS AND EXPORT */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full sm:max-w-[300px]">
          <select
            value={draftFilters.agentId}
            onChange={(e) =>
              setDraftFilters((previous) => ({
                ...previous,
                agentId: e.target.value,
              }))
            }
            disabled={agentsLoading}
            className="h-12 w-full appearance-none rounded-full border border-slate-200 bg-white px-5 pr-10 text-sm text-black shadow-sm focus:outline-none"
          >
            <option value="">
              {agentsLoading ? "Loading agents..." : "All Agents"}
            </option>

            {agents.map((agent) => (
              <option key={agent.id} value={agent.id}>
                {agent.name?.trim() || "Unnamed Agent"}
              </option>
            ))}
          </select>

          <FiChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:flex">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#D9E2EC] bg-white px-4 text-sm font-semibold text-[#22324A] shadow-sm transition hover:bg-slate-50 sm:px-6"
          >
            <FiFilter />
            Filter
          </button>

          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#0D3553] px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B2C45] disabled:cursor-not-allowed disabled:opacity-60 sm:px-6"
          >
            {exporting ? (
              <FiRefreshCw className="animate-spin" />
            ) : (
              <FiDownload className="text-base" />
            )}
            {exporting ? "Exporting..." : "Export CSV"}
          </button>
        </div>
      </div>

      {agentsError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
          <p className="text-sm text-red-600">{agentsError}</p>
          <button
            onClick={fetchAgents}
            className="text-sm font-semibold text-red-700"
          >
            Retry
          </button>
        </div>
      )}

      {exportError && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
          {exportError}
        </p>
      )}

      {/* FILTER PANEL */}
      {showFilters && (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-lg sm:p-6">
          <h3 className="mb-5 text-lg font-semibold text-[#22324A]">
            Filter Requests
          </h3>

          <div className="grid gap-5 sm:grid-cols-3">
            <div>
              <label className="mb-2 block text-sm font-medium text-[#22324A]">
                Status
              </label>

              <select
                value={draftFilters.status}
                onChange={(e) =>
                  setDraftFilters((previous) => ({
                    ...previous,
                    status: e.target.value as Filters["status"],
                  }))
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-black"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#22324A]">
                From Date
              </label>

              <input
                type="date"
                value={draftFilters.from}
                max={draftFilters.to || undefined}
                onChange={(e) =>
                  setDraftFilters((previous) => ({
                    ...previous,
                    from: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-black"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-[#22324A]">
                To Date
              </label>

              <input
                type="date"
                value={draftFilters.to}
                min={draftFilters.from || undefined}
                onChange={(e) =>
                  setDraftFilters((previous) => ({
                    ...previous,
                    to: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-black"
              />
            </div>
          </div>

          <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              onClick={handleResetFilters}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm text-[#22324A]"
            >
              Reset
            </button>

            <button
              onClick={handleApplyFilters}
              className="rounded-xl bg-[#0D3553] px-5 py-2.5 text-sm text-white"
            >
              Apply Filter
            </button>
          </div>
        </div>
      )}

      {/* WITHDRAWAL REQUESTS */}
      <div className="min-w-0 overflow-hidden rounded-[24px] border border-slate-200 bg-white shadow-sm sm:rounded-[32px]">
        <div className="border-b border-slate-100 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-bold text-[#22324A] sm:text-2xl">
              Withdrawal Records
            </h2>

            <span className="text-sm text-slate-500">
              {filters.status
                ? `${filters.status.charAt(0).toUpperCase()}${filters.status.slice(1)} withdrawals`
                : "All withdrawal statuses"}
            </span>
          </div>
        </div>

        {/* MOBILE CARDS */}
        <div className="space-y-4 p-4 md:hidden">
          {loading ? (
            <p className="py-10 text-center text-slate-500">
              Loading withdrawals...
            </p>
          ) : error ? (
            <div className="py-10 text-center">
              <p className="text-sm text-red-500">{error}</p>
              <button
                onClick={fetchWithdrawals}
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#0D3553]"
              >
                <FiRefreshCw />
                Retry
              </button>
            </div>
          ) : withdrawals.length === 0 ? (
            <p className="py-10 text-center text-slate-500">
              No withdrawal records found.
            </p>
          ) : (
            withdrawals.map((item, index) => {
              const status = getStatus(item);

              return (
                <article
                  key={getRecordId(item, index)}
                  className="rounded-2xl border border-slate-200 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-semibold text-[#22324A]">
                      {getAgentName(item)}
                    </p>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium ${getStatusStyle(status)}`}
                    >
                      {getStatusLabel(item)}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-xs text-slate-400">Amount</p>
                      <p className="mt-1 font-semibold text-[#22324A]">
                        {formatCurrency(getAmount(item))}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Requested At</p>
                      <p className="mt-1 text-sm text-slate-600">
                        {formatLagosDate(getRequestedAt(item))}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 border-t border-slate-100 pt-3">
                    <p className="text-xs text-slate-400">Bank Details</p>
                    <p className="mt-1 break-words text-sm text-slate-600">
                      {getBankDetails(item)}
                    </p>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* DESKTOP TABLE */}
        <div className="hidden overflow-x-auto md:block">
          <table className="min-w-full">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr className="text-left text-sm font-semibold text-slate-500">
                <th className="px-6 py-5 lg:px-8">Agent</th>
                <th className="px-6 py-5 lg:px-8">Amount</th>
                <th className="px-6 py-5 lg:px-8">Requested At</th>
                <th className="px-6 py-5 lg:px-8">Bank Details</th>
                <th className="px-6 py-5 lg:px-8">Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-8 py-12 text-center text-slate-500"
                  >
                    Loading withdrawals...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={5} className="px-8 py-12 text-center">
                    <p className="text-red-500">{error}</p>
                    <button
                      onClick={fetchWithdrawals}
                      className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#0D3553]"
                    >
                      <FiRefreshCw />
                      Retry
                    </button>
                  </td>
                </tr>
              ) : withdrawals.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-8 py-12 text-center text-slate-500"
                  >
                    No withdrawal records found.
                  </td>
                </tr>
              ) : (
                withdrawals.map((item, index) => {
                  const status = getStatus(item);

                  return (
                    <tr
                      key={getRecordId(item, index)}
                      className="border-b border-slate-100 transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-6 font-medium text-[#22324A] lg:px-8">
                        {getAgentName(item)}
                      </td>

                      <td className="px-6 py-6 font-semibold text-[#22324A] lg:px-8">
                        {formatCurrency(getAmount(item))}
                      </td>

                      <td className="px-6 py-6 text-slate-600 lg:px-8">
                        {formatLagosDate(getRequestedAt(item))}
                      </td>

                      <td className="max-w-[260px] break-words px-6 py-6 text-sm text-slate-600 lg:px-8">
                        {getBankDetails(item)}
                      </td>

                      <td className="px-6 py-6 lg:px-8">
                        <span
                          className={`rounded-full px-4 py-2 text-sm font-medium ${getStatusStyle(status)}`}
                        >
                          {getStatusLabel(item)}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col gap-4 border-t border-slate-200 px-4 py-5 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p className="text-center text-sm text-slate-500 md:text-left">
            Showing {firstRecord}–{lastRecord} of {total} withdrawals
          </p>

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={() => setPage((previous) => Math.max(1, previous - 1))}
              disabled={page <= 1 || loading}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm font-medium text-[#22324A]">
              {page} / {totalPages || 1}
            </span>

            <button
              onClick={() =>
                setPage((previous) =>
                  Math.min(totalPages, previous + 1)
                )
              }
              disabled={page >= totalPages || loading || totalPages === 0}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
