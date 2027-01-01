
import { useCallback, useEffect, useRef, useState } from "react";
import {
  FiGift,
  FiDollarSign,
  FiCreditCard,
  FiPlus,
  FiX,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiRefreshCw,
} from "react-icons/fi";
import toast from "react-hot-toast";

import StatCard from "../components/StatCard";

import {
  getBonusStats,
  getAllBonuses,
  getAgents,
  assignBonus,
} from "../services/bonus";

import type { BonusStats } from "../types/bonus";

interface Bonus {
  _id: string;
  userId?: {
    _id?: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  } | null;
  type: string;
  amount: number;
  status: string;
  note?: string;
  createdAt: string;
}

interface Agent {
  _id: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  email?: string;
  isActive?: boolean;
  banned?: boolean;
}

const PAGE_SIZE = 20;

const initialForm = {
  agent: "",
  type: "",
  amount: "",
  note: "",
};

export default function BonusManagementPage() {
  const [tab, setTab] = useState("All Bonuses");

  const [bonuses, setBonuses] = useState<Bonus[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [totalPages, setTotalPages] = useState<number | null>(null);
  const [search, setSearch] = useState("");

  const requestId = useRef(0);

  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const [agents, setAgents] = useState<Agent[]>([]);
  const [agentsLoading, setAgentsLoading] = useState(false);
  const [agentsError, setAgentsError] = useState("");

  const [stats, setStats] = useState<BonusStats>({
    totalBonusesIssued: 0,
    activeBonuses: 0,
    monthlyBonusSpend: 0,
  });
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState("");

  const [form, setForm] = useState(initialForm);

  const getCurrentStatus = (selectedTab: string) => {
    if (selectedTab === "Active Bonuses") return "pending";
    if (selectedTab === "Completed Bonuses") return "paid";
    return undefined;
  };

  // Fetch bonus statistics
  const fetchBonusStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      setStatsError("");

      const response = await getBonusStats();

      if (response?.data) {
        setStats(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch bonus statistics:", error);
      setStatsError("Failed to load bonus statistics.");
    } finally {
      setStatsLoading(false);
    }
  }, []);

  // Fetch agents
  const fetchAgents = useCallback(async () => {
    try {
      setAgentsLoading(true);
      setAgentsError("");

      const response = await getAgents();

      setAgents(response.data?.users || []);
    } catch (error) {
      console.error("Failed to fetch agents:", error);
      setAgentsError("Failed to load agents. Please try again.");
      setAgents([]);
    } finally {
      setAgentsLoading(false);
    }
  }, []);

  // Fetch bonuses with backend pagination
  const fetchBonuses = useCallback(
    async (status?: string, requestedPage = 1) => {
      const currentRequest = ++requestId.current;

      try {
        setLoading(true);
        setError("");

        const response = await getAllBonuses(
          requestedPage,
          PAGE_SIZE,
          status
        );

        // Ignore outdated responses if another request has started.
        if (currentRequest !== requestId.current) return;

        const data = response.data;
        const records: Bonus[] = data?.bonuses || [];

        setBonuses(records);
        setPage(requestedPage);

        // Read pagination metadata when supplied by the backend.
        const pagination =
          data?.pagination ||
          data?.meta ||
          data;

        const reportedTotalPages = Number(
          pagination?.totalPages ??
          pagination?.totalPage ??
          pagination?.pages
        );

        const reportedTotal = Number(
          pagination?.total ??
          pagination?.totalRecords ??
          pagination?.totalItems
        );

        if (
          Number.isFinite(reportedTotalPages) &&
          reportedTotalPages > 0
        ) {
          setTotalPages(reportedTotalPages);
          setHasNextPage(requestedPage < reportedTotalPages);
        } else if (
          Number.isFinite(reportedTotal) &&
          reportedTotal >= 0
        ) {
          const calculatedTotalPages = Math.ceil(
            reportedTotal / PAGE_SIZE
          );

          setTotalPages(calculatedTotalPages);
          setHasNextPage(requestedPage < calculatedTotalPages);
        } else {
          // Fallback when the API does not return pagination metadata.
          setTotalPages(null);
          setHasNextPage(records.length === PAGE_SIZE);
        }
      } catch (error) {
        if (currentRequest !== requestId.current) return;

        console.error("Failed to fetch bonuses:", error);
        setError("Failed to load bonuses. Please try again.");
        setBonuses([]);
        setHasNextPage(false);
        setTotalPages(null);
      } finally {
        if (currentRequest === requestId.current) {
          setLoading(false);
        }
      }
    },
    []
  );

  useEffect(() => {
    fetchBonuses();
    fetchBonusStats();
    fetchAgents();

    return () => {
      requestId.current += 1;
    };
  }, [fetchBonuses, fetchBonusStats, fetchAgents]);

  // Change tabs
  const handleTabChange = (item: string) => {
    if (item === tab) return;

    setTab(item);
    setSearch("");
    setPage(1);

    fetchBonuses(getCurrentStatus(item), 1);
  };

  // Pagination
  const handlePreviousPage = () => {
    if (page <= 1 || loading) return;

    fetchBonuses(getCurrentStatus(tab), page - 1);
  };

  const handleNextPage = () => {
    if (!hasNextPage || loading) return;

    fetchBonuses(getCurrentStatus(tab), page + 1);
  };

  // Assign bonus
  const handleAssignBonus = async () => {
    if (!form.agent) {
      toast.error("Please select an agent.");
      return;
    }

    if (!form.type) {
      toast.error("Please select a bonus type.");
      return;
    }

    const amount = Number(form.amount);

    if (!form.amount || !Number.isFinite(amount) || amount <= 0) {
      toast.error("Please enter a valid bonus amount.");
      return;
    }

    if (!form.note.trim()) {
      toast.error("Please enter a reason for the bonus.");
      return;
    }

    const selectedAgent = agents.find(
      (agent) => agent._id === form.agent
    );

    if (selectedAgent?.banned || selectedAgent?.isActive === false) {
      toast.error("You cannot assign a bonus to an inactive or banned agent.");
      return;
    }

    try {
      setAssigning(true);

      await assignBonus({
        userId: form.agent,
        type: form.type,
        amount,
        note: form.note.trim(),
      });

      toast.success("Bonus assigned successfully.");

      setShowAssignModal(false);
      setForm(initialForm);

      // Refresh the first page so the newly assigned bonus can appear.
      setPage(1);

      await Promise.all([
        fetchBonuses(getCurrentStatus(tab), 1),
        fetchBonusStats(),
      ]);
    } catch (error: any) {
      console.error("Failed to assign bonus:", error);

      toast.error(
        error?.response?.data?.message ||
          "Failed to assign bonus. Please try again."
      );
    } finally {
      setAssigning(false);
    }
  };

  const statCards = [
    {
      title: "Total Bonuses Issued",
      value: `₦${(stats.totalBonusesIssued || 0).toLocaleString()}`,
      Icon: FiGift,
    },
    {
      title: "Active Bonuses",
      value: (stats.activeBonuses || 0).toString(),
      Icon: FiCreditCard,
    },
    {
      title: "Monthly Bonus Spend",
      value: `₦${(stats.monthlyBonusSpend || 0).toLocaleString()}`,
      Icon: FiDollarSign,
    },
  ];

  const formatBonusType = (type?: string) =>
    (type || "Unknown")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());

  const getAgentName = (item: Bonus) => {
    const user = item.userId;

    if (user?.firstName || user?.lastName) {
      return `${user.firstName || ""} ${user.lastName || ""}`.trim();
    }

    return user?.email || "Unknown Agent";
  };

  const getInitials = (name: string) =>
    name
      .split(" ")
      .filter(Boolean)
      .map((n) => n[0])
      .join("")
      .substring(0, 2)
      .toUpperCase() || "AG";

  const formatAmount = (amount?: number) =>
    `₦${(Number(amount) || 0).toLocaleString()}`;

  const formatDate = (date?: string) =>
    date ? new Date(date).toLocaleDateString() : "N/A";

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "paid":
        return "Completed";
      case "pending":
        return "Pending";
      case "failed":
        return "Failed";
      default:
        return formatBonusType(status);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-[#DCFCE7] text-[#16A34A]";
      case "pending":
        return "bg-[#FEF3C7] text-[#D97706]";
      case "failed":
        return "bg-red-100 text-red-600";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  // Search within the currently loaded backend page.
  const filteredBonuses = bonuses.filter((item) => {
    const query = search.trim().toLowerCase();

    if (!query) return true;

    const searchableText = [
      getAgentName(item),
      item.userId?.email || "",
      item.type,
      formatBonusType(item.type),
      item.status,
      item.note || "",
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(query);
  });

  const getAgentOptionName = (agent: Agent) => {
    if (agent.firstName || agent.lastName) {
      return `${agent.firstName || ""} ${agent.lastName || ""}`.trim();
    }

    return agent.name || agent.email || "Unknown Agent";
  };

  const handleCloseModal = () => {
    if (assigning) return;

    setShowAssignModal(false);
    setForm(initialForm);
  };

  return (
    <section className="min-w-0 space-y-6 md:space-y-8">
      <h1 className="text-2xl font-bold text-[#22324A] sm:text-3xl lg:text-[42px]">
        Bonus Management
      </h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        {statCards.map((item) => (
          <StatCard
            key={item.title}
            title={item.title}
            value={statsLoading ? "Loading..." : item.value}
            Icon={item.Icon}
          />
        ))}
      </div>

      {statsError && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-100 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-600">{statsError}</p>
          <button
            onClick={fetchBonusStats}
            className="flex items-center gap-2 text-sm font-semibold text-red-700 hover:underline"
          >
            <FiRefreshCw />
            Retry
          </button>
        </div>
      )}

      {/* Tabs and Assign Bonus */}
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap gap-2 sm:gap-3">
          {[
            "All Bonuses",
            "Active Bonuses",
            "Completed Bonuses",
          ].map((item) => (
            <button
              key={item}
              onClick={() => handleTabChange(item)}
              disabled={loading}
              className={`rounded-full px-4 py-2.5 text-xs font-semibold !text-black transition disabled:cursor-not-allowed disabled:opacity-60 sm:px-6 sm:py-3 sm:text-sm lg:px-10 ${
                tab === item
                  ? "bg-[#DCE3E8]"
                  : "border border-slate-300 bg-white hover:bg-slate-50"
              }`}
            >
              {item}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowAssignModal(true)}
          className="flex w-full items-center justify-center gap-3 rounded-full bg-[#17324D] px-6 py-3 font-semibold text-white transition hover:bg-[#10283D] sm:w-fit sm:px-7"
        >
          <FiPlus />
          Assign Bonus
        </button>
      </div>

      {/* Recent Activities */}
      <div className="min-w-0 rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-bold text-[#22324A] sm:text-3xl">
            Recent Activities
          </h2>

          <div className="relative w-full sm:max-w-[320px]">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search agent, email or bonus..."
              className="h-11 w-full rounded-full border border-slate-200 bg-white pl-11 pr-4 text-sm outline-none transition focus:border-[#17324D] focus:ring-2 focus:ring-[#17324D]/10"
            />
          </div>
        </div>

        {/* Mobile Bonus Cards */}
        <div className="mt-6 space-y-4 md:hidden">
          {loading ? (
            <p className="py-10 text-center text-slate-500">
              Loading bonuses...
            </p>
          ) : error ? (
            <div className="py-10 text-center">
              <p className="text-sm text-red-500">{error}</p>
              <button
                onClick={() => fetchBonuses(getCurrentStatus(tab), page)}
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#17324D]"
              >
                <FiRefreshCw />
                Try again
              </button>
            </div>
          ) : filteredBonuses.length === 0 ? (
            <p className="py-10 text-center text-slate-500">
              {search.trim()
                ? "No bonuses match your search."
                : "No bonuses found."}
            </p>
          ) : (
            filteredBonuses.map((item) => {
              const agentName = getAgentName(item);

              return (
                <div
                  key={item._id}
                  className="rounded-2xl border border-slate-100 p-4"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#123552] text-sm font-semibold text-white">
                      {getInitials(agentName)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-[#22324A]">
                        {agentName}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {formatBonusType(item.type)}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(item.status)}`}
                    >
                      {getStatusLabel(item.status)}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3">
                    <div>
                      <p className="text-xs text-slate-400">Amount</p>
                      <p className="mt-1 font-semibold text-[#22324A]">
                        {formatAmount(item.amount)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Date</p>
                      <p className="mt-1 font-medium text-[#22324A]">
                        {formatDate(item.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table */}
        <div className="mt-8 hidden overflow-x-auto md:block">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="text-left text-sm text-slate-400">
                <th className="pb-5 font-medium">Agent</th>
                <th className="pb-5 font-medium">Bonus Type</th>
                <th className="pb-5 font-medium">Amount</th>
                <th className="pb-5 font-medium">Date</th>
                <th className="pb-5 font-medium">Status</th>
                <th className="pb-5 text-right font-medium">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-slate-500"
                  >
                    Loading bonuses...
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center">
                    <p className="text-red-500">{error}</p>
                    <button
                      onClick={() =>
                        fetchBonuses(getCurrentStatus(tab), page)
                      }
                      className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#17324D]"
                    >
                      <FiRefreshCw />
                      Try again
                    </button>
                  </td>
                </tr>
              ) : filteredBonuses.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 text-center text-slate-500"
                  >
                    {search.trim()
                      ? "No bonuses match your search."
                      : "No bonuses found."}
                  </td>
                </tr>
              ) : (
                filteredBonuses.map((item) => {
                  const agentName = getAgentName(item);

                  return (
                    <tr
                      key={item._id}
                      className="border-t border-slate-100"
                    >
                      <td className="py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#123552] font-semibold text-white">
                            {getInitials(agentName)}
                          </div>

                          <div>
                            <span className="font-medium text-[#22324A]">
                              {agentName}
                            </span>
                            {item.userId?.email && (
                              <p className="mt-1 text-xs text-slate-400">
                                {item.userId.email}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      <td>{formatBonusType(item.type)}</td>

                      <td className="font-medium text-[#22324A]">
                        {formatAmount(item.amount)}
                      </td>

                      <td>{formatDate(item.createdAt)}</td>

                      <td>
                        <span
                          className={`rounded-full px-4 py-1 text-sm font-medium ${getStatusStyle(item.status)}`}
                        >
                          {getStatusLabel(item.status)}
                        </span>
                      </td>

                      <td className="text-right">
                        <span className="text-2xl font-bold text-slate-300">
                          —
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center text-sm text-slate-500 sm:text-left">
            Page {page}
            {totalPages !== null ? ` of ${totalPages}` : ""}
            <span className="mx-2">·</span>
            {filteredBonuses.length} of {bonuses.length} records shown
          </p>

          <div className="flex items-center justify-center gap-2">
            <button
              onClick={handlePreviousPage}
              disabled={page <= 1 || loading}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[#22324A] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <FiChevronLeft />
            </button>

            <span className="flex h-10 min-w-10 items-center justify-center rounded-lg bg-[#17324D] px-3 text-sm font-semibold text-white">
              {page}
            </span>

            <button
              onClick={handleNextPage}
              disabled={!hasNextPage || loading}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[#22324A] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <FiChevronRight />
            </button>
          </div>
        </div>
      </div>

      {/* Assign Bonus Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4 backdrop-blur-sm">
          <div className="my-auto max-h-[90vh] w-full max-w-[700px] overflow-y-auto rounded-[24px] bg-white p-5 shadow-xl sm:rounded-[30px] sm:p-8 lg:p-10">
            <div className="mb-6 flex items-center justify-between sm:mb-8">
              <h2 className="text-2xl font-bold text-[#22324A] sm:text-[30px]">
                Assign Bonus
              </h2>

              <button
                onClick={handleCloseModal}
                disabled={assigning}
                className="shrink-0 rounded-full p-2 text-slate-500 transition hover:bg-slate-100 disabled:opacity-50"
                aria-label="Close modal"
              >
                <FiX size={24} />
              </button>
            </div>

            {agentsError && (
              <div className="mb-5 rounded-xl border border-red-100 bg-red-50 p-3">
                <p className="text-sm text-red-600">{agentsError}</p>
                <button
                  onClick={fetchAgents}
                  disabled={agentsLoading}
                  className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-red-700 disabled:opacity-50"
                >
                  <FiRefreshCw />
                  Retry
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
              {/* Agent */}
              <div>
                <label className="mb-2 block text-sm font-medium text-[#22324A]">
                  Agent
                </label>

                <select
                  value={form.agent}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      agent: e.target.value,
                    })
                  }
                  disabled={assigning || agentsLoading}
                  className="h-12 w-full rounded-xl border border-[#D7DEE5] bg-white px-4 text-sm disabled:bg-slate-50"
                >
                  <option value="">
                    {agentsLoading ? "Loading agents..." : "Select Agent"}
                  </option>

                  {agents.map((agent) => {
                    const unavailable =
                      Boolean(agent.banned) || agent.isActive === false;

                    return (
                      <option
                        key={agent._id}
                        value={agent._id}
                        disabled={unavailable}
                      >
                        {getAgentOptionName(agent)}
                        {agent.banned
                          ? " (Banned)"
                          : agent.isActive === false
                            ? " (Inactive)"
                            : ""}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Bonus Type */}
              <div>
                <label className="mb-2 block text-sm font-medium text-[#22324A]">
                  Bonus
                </label>

                <select
                  value={form.type}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      type: e.target.value,
                    })
                  }
                  disabled={assigning}
                  className="h-12 w-full rounded-xl border border-[#D7DEE5] bg-white px-4 text-sm"
                >
                  <option value="">Select Bonus Type</option>
                  <option value="agent_provider_approved">
                    Agent Provider Approved
                  </option>
                  <option value="agent_provider_first_job">
                    Agent Provider First Job
                  </option>
                  <option value="agent_commission_share">
                    Agent Commission Share
                  </option>
                  <option value="client_referral">
                    Client Referral
                  </option>
                  <option value="provider_free_commission">
                    Provider Free Commission
                  </option>
                </select>
              </div>

              {/* Amount */}
              <div>
                <label className="mb-2 block text-sm font-medium text-[#22324A]">
                  Enter Amount
                </label>

                <input
                  type="number"
                  min="1"
                  placeholder="Enter Amount"
                  value={form.amount}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      amount: e.target.value,
                    })
                  }
                  disabled={assigning}
                  className="h-12 w-full rounded-xl border border-[#D7DEE5] px-4 text-sm"
                />
              </div>

              {/* Reason */}
              <div>
                <label className="mb-2 block text-sm font-medium text-[#22324A]">
                  Reason
                </label>

                <input
                  placeholder="Enter reason for bonus"
                  value={form.note}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      note: e.target.value,
                    })
                  }
                  disabled={assigning}
                  className="h-12 w-full rounded-xl border border-[#D7DEE5] px-4 text-sm"
                />
              </div>

              {/* Modal Actions */}
              <div className="mt-2 flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end sm:gap-4">
                <button
                  onClick={handleCloseModal}
                  disabled={assigning}
                  className="rounded-xl border border-slate-200 px-8 py-3 text-[#22324A] transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  onClick={handleAssignBonus}
                  disabled={assigning || agentsLoading || agents.length === 0}
                  className="rounded-xl bg-[#17324D] px-8 py-3 text-white transition hover:bg-[#10283D] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {assigning ? "Assigning..." : "Assign Bonus"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
