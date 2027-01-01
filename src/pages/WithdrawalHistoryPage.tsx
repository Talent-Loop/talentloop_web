
import { useEffect, useState } from "react";
import {
  FiDownload,
  FiChevronDown,
  FiChevronLeft,
  FiChevronRight,
  FiFilter,
} from "react-icons/fi";

import {
  getAdminWithdrawals,
  getWithdrawalAgents,
  exportAdminWithdrawals,
} from "../services/withdrawals";

import type {
  WithdrawalAgent,
  WithdrawalRecord,
  WithdrawalStatus,
} from "../types/withdrawals";
const LIMIT = 20;

interface Filters {
  agentId: string;
  from: string;
  to: string;
  status: string;
}

const initialFilters: Filters = {
  agentId: "",
  from: "",
  to: "",
  status: "paid",
};

const getValue = (
  record: WithdrawalRecord,
  paths: string[]
): unknown => {
  for (const path of paths) {
    const value = path.split(".").reduce<unknown>((current, key) => {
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

const formatAmount = (value: unknown) => {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return "—";

  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (value: unknown) => {
  if (!value) return "—";

  const date = new Date(String(value));

  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat("en-NG", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
    timeZone: "Africa/Lagos",
  }).format(date);
};

const getAgentName = (record: WithdrawalRecord) => {
  const name = getValue(record, [
    "agentName",
    "agent.name",
    "user.name",
    "userId.name",
    "agentId.name",
  ]);

  return typeof name === "string" && name.trim()
    ? name
    : "Unknown Agent";
};

const getStatus = (record: WithdrawalRecord) => {
  const label = getValue(record, [
    "statusLabel",
    "displayLabel",
    "displayStatus",
  ]);

  if (typeof label === "string" && label.trim()) {
    return label;
  }

  const status = getValue(record, ["status"]);

  if (status === "paid") return "Completed";
  if (status === "failed") return "Failed";
  if (status === "pending") return "Pending";

  return typeof status === "string" ? status : "—";
};

const getStatusStyle = (record: WithdrawalRecord) => {
  const status = getValue(record, ["status"]);

  if (status === "paid") {
    return "bg-[#DCFCE7] text-[#16A34A]";
  }

  if (status === "failed") {
    return "bg-[#FEE2E2] text-[#DC2626]";
  }

  return "bg-[#FEF3C7] text-[#B45309]";
};

const getRecordId = (record: WithdrawalRecord, index: number) => {
  const id = getValue(record, ["_id", "id"]);

  return typeof id === "string" || typeof id === "number"
    ? String(id)
    : `withdrawal-${index}`;
};

export default function WithdrawalHistoryPage() {
  const [records, setRecords] = useState<WithdrawalRecord[]>([]);
  const [agents, setAgents] = useState<WithdrawalAgent[]>([]);

  const [draftFilters, setDraftFilters] =
    useState<Filters>(initialFilters);

  const [filters, setFilters] =
    useState<Filters>(initialFilters);

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAgents = async () => {
      try {
        const response = await getWithdrawalAgents();
        setAgents(response.data || []);
      } catch (err) {
        console.error("Failed to load withdrawal agents:", err);
      }
    };

    loadAgents();
  }, []);

  useEffect(() => {
    let active = true;

    const loadHistory = async () => {
      setLoading(true);
      setError("");

      try {
        const params = {
          page,
          limit: LIMIT,
          ...(filters.agentId && { agentId: filters.agentId }),
          ...(filters.from && { from: filters.from }),
          ...(filters.to && { to: filters.to }),
          ...(filters.status && {
            status: filters.status as WithdrawalStatus,
          }),
        };

        const response = await getAdminWithdrawals(params);

        if (!active) return;

        const data = response.data;

        setRecords(data?.items || []);
        setTotal(data?.total || 0);
        setTotalPages(data?.totalPages || 0);
      } catch (err) {
        console.error("Failed to load withdrawal history:", err);

        if (active) {
          setError(
            "Unable to load withdrawal history. Please try again."
          );
          setRecords([]);
          setTotal(0);
          setTotalPages(0);
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadHistory();

    return () => {
      active = false;
    };
  }, [page, filters]);

  const handleFilter = () => {
    if (
      draftFilters.from &&
      draftFilters.to &&
      draftFilters.from > draftFilters.to
    ) {
      setError("The start date cannot be after the end date.");
      return;
    }

    setFilters(draftFilters);
    setPage(1);
  };

  const handleReset = () => {
    setDraftFilters(initialFilters);
    setFilters(initialFilters);
    setPage(1);
    setError("");
  };

  const handleExport = async () => {
    setExporting(true);

    try {
      const params = {
        ...(filters.from && { from: filters.from }),
        ...(filters.to && { to: filters.to }),
        ...(filters.status && {
          status: filters.status as WithdrawalStatus,
        }),
      };

      const blob = await exportAdminWithdrawals(params);
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `Withdrawal_History_${
        new Date().toISOString().split("T")[0]
      }.csv`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to export withdrawal history:", err);
      setError("Unable to export withdrawal history. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <section className="min-w-0 space-y-6 sm:space-y-8">
      {/* PAGE HEADER */}
      <h1 className="text-2xl font-bold text-[#22324A] sm:text-3xl lg:text-[42px]">
        Withdrawal History
      </h1>

      {/* FILTERS AND EXPORT */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {/* FROM DATE */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#4B5563]">
              From date
            </label>
            <input
              type="date"
              value={draftFilters.from}
              onChange={(e) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  from: e.target.value,
                }))
              }
              className="h-12 w-full rounded-full border border-[#DCE3EA] bg-white px-5 text-sm text-black shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0D3553]/20"
            />
          </div>

          {/* TO DATE */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#4B5563]">
              To date
            </label>
            <input
              type="date"
              value={draftFilters.to}
              onChange={(e) =>
                setDraftFilters((prev) => ({
                  ...prev,
                  to: e.target.value,
                }))
              }
              className="h-12 w-full rounded-full border border-[#DCE3EA] bg-white px-5 text-sm text-black shadow-sm focus:outline-none focus:ring-2 focus:ring-[#0D3553]/20"
            />
          </div>

          {/* AGENT FILTER */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#4B5563]">
              Agent
            </label>
            <div className="relative">
              <select
                value={draftFilters.agentId}
                onChange={(e) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    agentId: e.target.value,
                  }))
                }
                className="h-12 w-full appearance-none rounded-full border border-[#DCE3EA] bg-white px-5 pr-12 text-sm font-medium text-black shadow-sm focus:outline-none"
              >
                <option value="">All Agents</option>
                {agents.map((agent) => (
                  <option key={agent.id} value={agent.id}>
                    {agent.name?.trim() || `Agent ${agent.id.slice(-6)}`}
                  </option>
                ))}
              </select>

              <FiChevronDown className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {/* STATUS FILTER */}
          <div>
            <label className="mb-2 block text-sm font-medium text-[#4B5563]">
              Status
            </label>
            <div className="relative">
              <select
                value={draftFilters.status}
                onChange={(e) =>
                  setDraftFilters((prev) => ({
                    ...prev,
                    status: e.target.value,
                  }))
                }
                className="h-12 w-full appearance-none rounded-full border border-[#DCE3EA] bg-white px-5 pr-12 text-sm font-medium text-black shadow-sm focus:outline-none"
              >
                <option value="">All Statuses</option>
                <option value="paid">Completed</option>
                <option value="failed">Failed</option>
                <option value="pending">Pending</option>
              </select>

              <FiChevronDown className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-slate-500" />
            </div>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleFilter}
            className="flex h-12 items-center justify-center gap-2 rounded-full border border-[#DCE3EA] bg-white px-6 text-sm font-semibold text-[#22324A] shadow-sm hover:bg-slate-50"
          >
            <FiFilter />
            Apply Filters
          </button>

          <button
            onClick={handleReset}
            className="h-12 rounded-full border border-[#DCE3EA] bg-white px-6 text-sm font-semibold text-[#22324A] hover:bg-slate-50"
          >
            Reset
          </button>

          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex h-12 items-center justify-center gap-2 rounded-full bg-[#0D3553] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B2C45] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <FiDownload />
            {exporting ? "Exporting..." : "Export CSV"}
          </button>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
          <span>{error}</span>
          <button
            onClick={() => {
              setError("");
              setPage(1);
              setFilters({ ...filters });
            }}
            className="font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* RECENT ACTIVITIES */}
      <div className="min-w-0 overflow-hidden rounded-2xl border border-[#E5EAF0] bg-white shadow-sm sm:rounded-3xl">
        <div className="flex items-center justify-between px-4 pt-5 sm:px-7 sm:pt-7">
          <h2 className="text-xl font-semibold text-[#22324A] sm:text-2xl lg:text-3xl">
            Recent Activities
          </h2>
          <span className="text-sm text-slate-500">
            {total} record{total !== 1 ? "s" : ""}
          </span>
        </div>

        {/* MOBILE CARDS */}
        <div className="space-y-4 p-4 md:hidden">
          {loading ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Loading withdrawal history...
            </div>
          ) : records.length > 0 ? (
            records.map((item, index) => (
              <article
                key={getRecordId(item, index)}
                className="rounded-2xl border border-[#E5EAF0] p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-[#22324A]">
                    {getAgentName(item)}
                  </p>

                  <span
                    className={`inline-flex shrink-0 rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(item)}`}
                  >
                    {getStatus(item)}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-4 border-t border-[#EEF2F6] pt-4">
                  <div>
                    <p className="text-xs text-slate-400">Amount</p>
                    <p className="mt-1 font-semibold text-[#22324A]">
                      {formatAmount(
                        getValue(item, [
                          "amount",
                          "withdrawalAmount",
                          "requestedAmount",
                        ])
                      )}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-slate-400">
                      Request Date
                    </p>
                    <p className="mt-1 text-sm text-[#4B5563]">
                      {formatDate(
                        getValue(item, ["requestedAt", "createdAt"])
                      )}
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t border-[#EEF2F6] pt-3">
                  <p className="text-xs text-slate-400">Reference</p>
                  <p className="mt-1 break-all text-sm font-medium text-[#4B5563]">
                    {String(
                      getValue(item, [
                        "reference",
                        "transferReference",
                        "paystackReference",
                        "transactionReference",
                      ]) || "—"
                    )}
                  </p>
                </div>
              </article>
            ))
          ) : (
            <div className="py-10 text-center text-sm text-slate-500">
              {error
                ? "Withdrawal history could not be loaded."
                : "No withdrawal records found."}
            </div>
          )}
        </div>

        {/* DESKTOP TABLE */}
        <div className="hidden overflow-x-auto p-6 md:block">
          <table className="w-full min-w-[750px] border-separate border-spacing-0">
            <thead>
              <tr className="bg-[#EEF2F6] text-left text-sm font-semibold text-[#22324A]">
                <th className="rounded-l-xl px-5 py-4">Agent</th>
                <th className="px-5 py-4">Amount</th>
                <th className="px-5 py-4">Request Date</th>
                <th className="px-5 py-4">Reference</th>
                <th className="rounded-r-xl px-5 py-4">Status</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-slate-500"
                  >
                    Loading withdrawal history...
                  </td>
                </tr>
              ) : records.length > 0 ? (
                records.map((item, index) => (
                  <tr
                    key={getRecordId(item, index)}
                    className="border-b border-[#EEF2F6] last:border-0"
                  >
                    <td className="px-5 py-6 font-semibold text-[#22324A]">
                      {getAgentName(item)}
                    </td>

                    <td className="px-5 py-6 font-semibold text-[#22324A]">
                      {formatAmount(
                        getValue(item, [
                          "amount",
                          "withdrawalAmount",
                          "requestedAmount",
                        ])
                      )}
                    </td>

                    <td className="px-5 py-6 text-[#4B5563]">
                      {formatDate(
                        getValue(item, ["requestedAt", "createdAt"])
                      )}
                    </td>

                    <td className="px-5 py-6 text-[#4B5563]">
                      {String(
                        getValue(item, [
                          "reference",
                          "transferReference",
                          "paystackReference",
                          "transactionReference",
                        ]) || "—"
                      )}
                    </td>

                    <td className="px-5 py-6">
                      <span
                        className={`inline-flex rounded-full px-4 py-1 text-sm font-medium ${getStatusStyle(item)}`}
                      >
                        {getStatus(item)}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={5}
                    className="py-12 text-center text-slate-500"
                  >
                    {error
                      ? "Withdrawal history could not be loaded."
                      : "No withdrawal records found."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* PAGINATION */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#E5EAF0] bg-white px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between">
        <p className="text-center text-sm font-medium text-[#4B5563] md:text-left">
          Showing{" "}
          {total === 0 ? 0 : (page - 1) * LIMIT + 1}
          {" – "}
          {Math.min(page * LIMIT, total)} of {total} records
        </p>

        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            disabled={page <= 1 || loading}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE3EA] text-[#64748B] hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiChevronLeft />
          </button>

          <span className="px-3 text-sm font-medium text-[#22324A]">
            Page {page} of {Math.max(totalPages, 1)}
          </span>

          <button
            onClick={() =>
              setPage((prev) => Math.min(totalPages, prev + 1))
            }
            disabled={page >= totalPages || loading || totalPages === 0}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#DCE3EA] text-[#64748B] hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <FiChevronRight />
          </button>
        </div>
      </div>
    </section>
  );
}
