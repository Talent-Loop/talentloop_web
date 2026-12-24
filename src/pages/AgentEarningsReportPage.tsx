
import { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import {
  FiChevronDown,
  FiDownload,
  FiDollarSign,
  FiCreditCard,
} from "react-icons/fi";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import type { IconType } from "react-icons";
import StatCard from "../components/StatCard";
import { getTransactions } from "../services/transactions";

interface AgentReference {
  _id?: string;
  name?: string;
  email?: string;
}

interface Transaction {
  _id: string;
  agentId: AgentReference | string | null;
  agentFee: number;
  commissionAmount: number;
  agreedPrice: number;
  status: string;
  createdAt: string;
  paymentReference?: string | null;
}

interface AgentOption {
  id: string;
  name: string;
}

interface AgentPerformance {
  id: string;
  name: string;
  earnings: number;
  transactions: number;
}

interface EarningsData {
  day: string;
  value: number;
}

interface SourceData {
  name: string;
  value: number;
  color: string;
}

interface StatItem {
  title: string;
  value: string;
  label: string;
  Icon: IconType;
}

const months = [
  { value: "all", label: "All Months" },
  { value: "0", label: "January" },
  { value: "1", label: "February" },
  { value: "2", label: "March" },
  { value: "3", label: "April" },
  { value: "4", label: "May" },
  { value: "5", label: "June" },
  { value: "6", label: "July" },
  { value: "7", label: "August" },
  { value: "8", label: "September" },
  { value: "9", label: "October" },
  { value: "10", label: "November" },
  { value: "11", label: "December" },
];

const formatCurrency = (value: number) =>
  `₦${(value || 0).toLocaleString("en-NG", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;

const getAgentId = (
  agent: AgentReference | string | null
): string | null => {
  if (!agent) return null;
  return typeof agent === "string" ? agent : agent._id || null;
};

const getAgentName = (
  agent: AgentReference | string | null
): string => {
  if (!agent) return "";

  if (typeof agent === "string") {
    return agent;
  }

  return agent.name || agent.email || agent._id || "Unknown Agent";
};

export default function AgentEarningsReportPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [month, setMonth] = useState("all");
  const [agent, setAgent] = useState("all");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [totalPages, setTotalPages] = useState(1);

  // Fetch transactions
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getTransactions();

        if (!response?.success || !response?.data) {
          throw new Error(
            response?.message || "Unable to fetch transactions."
          );
        }

        setTransactions(response.data.transactions || []);
        setTotalPages(response.data.totalPages || 1);
      } catch (err: any) {
        console.error("Agent earnings report error:", err);

        setError(
          err?.response?.data?.message ||
            err?.message ||
            "Failed to load transactions."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, []);

  // Build agent dropdown options dynamically
  const agents = useMemo<AgentOption[]>(() => {
    const uniqueAgents = new Map<string, string>();

    transactions.forEach((transaction) => {
      const id = getAgentId(transaction.agentId);

      if (!id) return;

      const name = getAgentName(transaction.agentId);

      uniqueAgents.set(id, name);
    });

    return Array.from(uniqueAgents.entries()).map(([id, name]) => ({
      id,
      name,
    }));
  }, [transactions]);

  // Filter transactions by selected month and agent
  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const transactionDate = new Date(transaction.createdAt);

      const matchesMonth =
        month === "all" ||
        transactionDate.getMonth().toString() === month;

      const transactionAgentId = getAgentId(transaction.agentId);

      const matchesAgent =
        agent === "all" || transactionAgentId === agent;

      return matchesMonth && matchesAgent;
    });
  }, [transactions, month, agent]);

  // Calculate summary figures from filtered transactions
  const totalAgentFees = filteredTransactions.reduce(
    (total, transaction) => total + (Number(transaction.agentFee) || 0),
    0
  );

  const totalCommission = filteredTransactions.reduce(
    (total, transaction) =>
      total + (Number(transaction.commissionAmount) || 0),
    0
  );

  const stats: StatItem[] = [
    {
      title: "Total Agent Fees",
      value: formatCurrency(totalAgentFees),
      label: "Agent earnings from transactions",
      Icon: FiCreditCard,
    },
    {
      title: "Total Commission",
      value: formatCurrency(totalCommission),
      label: "Commission from filtered transactions",
      Icon: FiDollarSign,
    },
  ];

  // Build daily agent earnings chart
  const earningsData = useMemo<EarningsData[]>(() => {
    const dailyEarnings = new Map<string, number>();

    filteredTransactions.forEach((transaction) => {
      const date = new Date(transaction.createdAt);

      if (Number.isNaN(date.getTime())) return;

      const day = date.toLocaleDateString("en-NG", {
        day: "numeric",
        month: "short",
      });

      dailyEarnings.set(
        day,
        (dailyEarnings.get(day) || 0) +
          (Number(transaction.agentFee) || 0)
      );
    });

    return Array.from(dailyEarnings.entries())
      .map(([day, value]) => ({ day, value }))
      .reverse();
  }, [filteredTransactions]);

  // Build actual commission and agent fee breakdown
  const sourceData: SourceData[] = [
    {
      name: "Agent Fees",
      value: totalAgentFees,
      color: "#17324D",
    },
    {
      name: "Platform Commission",
      value: totalCommission,
      color: "#AFC4E8",
    },
  ].filter((item) => item.value > 0);

  // Calculate agent performance
  const agentPerformance = useMemo<AgentPerformance[]>(() => {
    const performance = new Map<string, AgentPerformance>();

    filteredTransactions.forEach((transaction) => {
      const id = getAgentId(transaction.agentId);

      if (!id) return;

      const name = getAgentName(transaction.agentId);

      const existing = performance.get(id);

      if (existing) {
        existing.earnings += Number(transaction.agentFee) || 0;
        existing.transactions += 1;
      } else {
        performance.set(id, {
          id,
          name,
          earnings: Number(transaction.agentFee) || 0,
          transactions: 1,
        });
      }
    });

    return Array.from(performance.values()).sort(
      (a, b) => b.earnings - a.earnings
    );
  }, [filteredTransactions]);

  // Export filtered transactions
  const handleExport = () => {
    if (!filteredTransactions.length) return;

    const exportData = filteredTransactions.map((transaction) => ({
      TransactionID: transaction._id,
      Date: new Date(transaction.createdAt).toLocaleDateString("en-NG"),
      Agent: getAgentName(transaction.agentId) || "No Agent Assigned",
      AgentFee: transaction.agentFee,
      Commission: transaction.commissionAmount,
      AgreedPrice: transaction.agreedPrice,
      Status: transaction.status,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);

    worksheet["!cols"] = [
      { wch: 30 },
      { wch: 18 },
      { wch: 30 },
      { wch: 18 },
      { wch: 18 },
      { wch: 18 },
      { wch: 15 },
    ];

    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(
      workbook,
      worksheet,
      "Agent Earnings"
    );

    XLSX.writeFile(
      workbook,
      `Agent_Earnings_Report_${new Date()
        .toISOString()
        .split("T")[0]}.xlsx`
    );
  };

  return (
    <section className="min-w-0 space-y-6 md:space-y-8">
      <h1 className="text-2xl font-bold text-[#22324A] sm:text-3xl lg:text-[42px]">
        Agent Earnings Report
      </h1>

      {/* Filters and Export */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
          {/* Month Filter */}
          <div className="relative w-full">
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full appearance-none rounded-full border border-slate-200 bg-white px-5 py-3 pr-10 text-sm font-medium text-[#22324A] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#17324D]/20"
            >
              {months.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <FiChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>

          {/* Agent Filter */}
          <div className="relative w-full">
            <select
              value={agent}
              onChange={(e) => setAgent(e.target.value)}
              className="w-full appearance-none rounded-full border border-slate-200 bg-white px-5 py-3 pr-10 text-sm font-medium text-[#22324A] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#17324D]/20"
            >
              <option value="all">All Agents</option>

              {agents.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>

            <FiChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" />
          </div>
        </div>

        <button
          onClick={handleExport}
          disabled={loading || filteredTransactions.length === 0}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#0D3553] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B2C45] disabled:cursor-not-allowed disabled:opacity-50 sm:w-fit"
        >
          <FiDownload />
          Export
        </button>
      </div>

      {/* Filter information */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-slate-400">
        <p>
          {loading
            ? "Loading transactions..."
            : `${filteredTransactions.length} transaction(s) found`}
        </p>

        <button
          onClick={() => {
            setMonth("all");
            setAgent("all");
          }}
          className="font-medium text-[#17324D] hover:underline"
        >
          Clear filters
        </button>
      </div>

      {totalPages > 1 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
          Only the currently loaded transaction page is being filtered.
          The backend returned {totalPages} pages. Full-report filtering
          will require loading all pages or backend filtering.
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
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

      {/* Earnings Charts */}
      <div className="grid min-w-0 gap-5 xl:grid-cols-[1.8fr_0.9fr]">
        {/* Earnings Overview */}
        <div className="min-w-0 rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:p-8">
          <h2 className="text-xl font-bold text-[#22324A] sm:text-2xl lg:text-3xl">
            Earnings Overview
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Agent fees by transaction date
          </p>

          <div className="mt-5 h-[240px] w-full min-w-0 sm:h-[280px]">
            {loading ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Loading earnings...
              </div>
            ) : earningsData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-center text-sm text-slate-400">
                No earnings data available for this selection.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={earningsData}
                  margin={{ top: 5, right: 10, left: 0, bottom: 5 }}
                >
                  <CartesianGrid stroke="#E5E7EB" vertical={false} />

                  <XAxis
                    dataKey="day"
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                    tick={{ fill: "#94A3B8", fontSize: 11 }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={65}
                    tick={{ fill: "#94A3B8", fontSize: 11 }}
                    tickFormatter={(value) =>
                      `₦${Number(value).toLocaleString("en-NG")}`
                    }
                  />

                  <Tooltip
                    formatter={(value) => [
                      formatCurrency(Number(value)),
                      "Agent Fees",
                    ]}
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E5E7EB",
                    }}
                  />

                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke="#24364B"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#24364B" }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Earnings Breakdown */}
        <div className="min-w-0 rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:p-8">
          <h2 className="text-xl font-bold text-[#22324A] sm:text-2xl lg:text-3xl">
            Earnings Breakdown
          </h2>

          <p className="mt-2 text-sm text-slate-400">
            Agent fees vs platform commission
          </p>

          <div className="mt-5 h-[260px] w-full min-w-0 sm:h-[280px]">
            {loading ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Loading breakdown...
              </div>
            ) : sourceData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-center text-sm text-slate-400">
                No breakdown data available for this selection.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sourceData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="45%"
                    outerRadius="68%"
                    paddingAngle={2}
                  >
                    {sourceData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>

                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                  />

                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    formatter={(value) => (
                      <span className="text-xs text-slate-600 sm:text-sm">
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* Top Performing Agents */}
      <div className="min-w-0 rounded-[28px] border border-slate-200 bg-white p-4 shadow-sm sm:p-6 lg:p-8">
        <h2 className="text-2xl font-bold text-[#22324A] sm:text-3xl lg:text-[34px]">
          Top Performing Agents
        </h2>

        <p className="mt-2 text-sm text-slate-400">
          Ranked by recorded agent fees
        </p>

        {loading ? (
          <div className="py-12 text-center text-sm text-slate-400">
            Loading agent performance...
          </div>
        ) : agentPerformance.length === 0 ? (
          <div className="py-12 text-center">
            <FiCreditCard className="mx-auto mb-3 text-4xl text-slate-300" />

            <p className="font-semibold text-[#22324A]">
              No agent earnings recorded
            </p>

            <p className="mt-2 text-sm text-slate-400">
              No transactions with assigned agents were found for this
              selection.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Cards */}
            <div className="mt-6 space-y-4 md:hidden">
              {agentPerformance.map((item, index) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-100 p-4"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-[#22324A]">
                      {index + 1}
                    </span>

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#17324D] text-sm font-semibold text-white">
                      {item.name.slice(0, 2).toUpperCase()}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-[#22324A]">
                        {item.name}
                      </p>

                      <p className="text-xs text-slate-400">
                        {item.transactions} Transactions
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                    <span className="text-sm text-slate-400">
                      Agent Earnings
                    </span>

                    <span className="font-semibold text-[#22324A]">
                      {formatCurrency(item.earnings)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop Table */}
            <div className="mt-8 hidden overflow-x-auto md:block">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-sm text-slate-400">
                    <th className="pb-5 font-medium">Rank</th>
                    <th className="pb-5 font-medium">Agent</th>
                    <th className="pb-5 font-medium">Earnings</th>
                    <th className="pb-5 text-right font-medium">
                      Transactions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {agentPerformance.map((item, index) => (
                    <tr
                      key={item.id}
                      className="border-b border-slate-100 last:border-none"
                    >
                      <td className="py-6 font-semibold text-[#22324A]">
                        {index + 1}
                      </td>

                      <td className="py-6">
                        <div className="flex items-center gap-4">
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#17324D] font-semibold text-white">
                            {item.name.slice(0, 2).toUpperCase()}
                          </div>

                          <span className="font-semibold text-[#22324A]">
                            {item.name}
                          </span>
                        </div>
                      </td>

                      <td className="py-6 font-semibold text-[#22324A]">
                        {formatCurrency(item.earnings)}
                      </td>

                      <td className="py-6 text-right font-semibold text-[#22324A]">
                        {item.transactions}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
