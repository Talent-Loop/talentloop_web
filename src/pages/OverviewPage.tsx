
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FiUsers,
  FiUserCheck,
  FiUserX,
  FiDollarSign,
  FiCheckCircle,
  FiBriefcase,
  FiCreditCard,
  FiTrendingUp,
} from "react-icons/fi";

import type { IconType } from "react-icons";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

import StatCard from "../components/StatCard";
import ChartPanel from "../components/ChartPanel";

import {
  getPlatformStats,
  getUserGrowth,
  getVerificationPerformance,
  getTransactionVolume,
  type PlatformStats,
  type UserGrowthMonth,
  type VerificationPerformance,
  type TransactionVolumeMonth,
} from "../services/platformStats";

interface StatItem {
  title: string;
  value: string;
  label: string;
  Icon: IconType;
}

interface StatSection {
  title: string;
  description: string;
  items: StatItem[];
}

const NAVY = "#24364B";
const RED = "#EF4444";
const GRID = "#E5E7EB";

const hoverEffect = {
  y: -5,
  boxShadow: "0px 12px 28px rgba(15, 23, 42, 0.12)",
};

const hoverTransition = {
  type: "spring" as const,
  stiffness: 300,
  damping: 20,
};

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-NG").format(value ?? 0);

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value ?? 0);

const formatMonth = (month: string) => {
  const [year, monthNumber] = month.split("-");
  const date = new Date(Number(year), Number(monthNumber) - 1);

  return date.toLocaleDateString("en-NG", {
    month: "short",
  });
};

function ChartEmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-80 items-center justify-center text-center">
      <p className="max-w-sm text-sm text-slate-500">{message}</p>
    </div>
  );
}

function ChartError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex h-80 flex-col items-center justify-center gap-3 text-center">
      <p className="max-w-sm text-sm text-red-600">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="text-sm font-semibold text-[#24364B] hover:underline"
      >
        Try again
      </button>
    </div>
  );
}

export default function OverviewPage() {
  const [stats, setStats] = useState<PlatformStats | null>(null);

  const [userGrowth, setUserGrowth] = useState<UserGrowthMonth[]>([]);
  const [verification, setVerification] =
    useState<VerificationPerformance | null>(null);
  const [transactions, setTransactions] =
    useState<TransactionVolumeMonth[]>([]);

  const [statsLoading, setStatsLoading] = useState(true);
  const [growthLoading, setGrowthLoading] = useState(true);
  const [verificationLoading, setVerificationLoading] = useState(true);
  const [transactionsLoading, setTransactionsLoading] = useState(true);

  const [statsError, setStatsError] = useState("");
  const [growthError, setGrowthError] = useState("");
  const [verificationError, setVerificationError] = useState("");
  const [transactionsError, setTransactionsError] = useState("");

  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadStats = async () => {
      try {
        setStatsLoading(true);
        setStatsError("");

        const response = await getPlatformStats();

        if (isMounted) setStats(response);
      } catch (err) {
        if (isMounted) {
          setStatsError(
            err instanceof Error
              ? err.message
              : "Failed to load platform statistics."
          );
        }
      } finally {
        if (isMounted) setStatsLoading(false);
      }
    };

    const loadGrowth = async () => {
      try {
        setGrowthLoading(true);
        setGrowthError("");

        const response = await getUserGrowth(12);

        if (isMounted) setUserGrowth(response);
      } catch (err) {
        if (isMounted) {
          setGrowthError(
            err instanceof Error
              ? err.message
              : "Failed to load user growth."
          );
        }
      } finally {
        if (isMounted) setGrowthLoading(false);
      }
    };

    const loadVerification = async () => {
      try {
        setVerificationLoading(true);
        setVerificationError("");

        const response = await getVerificationPerformance(12);

        if (isMounted) setVerification(response);
      } catch (err) {
        if (isMounted) {
          setVerificationError(
            err instanceof Error
              ? err.message
              : "Failed to load verification performance."
          );
        }
      } finally {
        if (isMounted) setVerificationLoading(false);
      }
    };

    const loadTransactions = async () => {
      try {
        setTransactionsLoading(true);
        setTransactionsError("");

        const response = await getTransactionVolume(12);

        if (isMounted) setTransactions(response);
      } catch (err) {
        if (isMounted) {
          setTransactionsError(
            err instanceof Error
              ? err.message
              : "Failed to load transaction volume."
          );
        }
      } finally {
        if (isMounted) setTransactionsLoading(false);
      }
    };

    void loadStats();
    void loadGrowth();
    void loadVerification();
    void loadTransactions();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  const statSections: StatSection[] = [
    {
      title: "Users & Providers",
      description: "Overview of registered users and provider accounts.",
      items: [
        {
          title: "Total Users",
          value: stats ? formatNumber(stats.totalUsers) : "—",
          label: "All registered users",
          Icon: FiUsers,
        },
        {
          title: "Total Clients",
          value: stats ? formatNumber(stats.totalClients) : "—",
          label: "Registered clients",
          Icon: FiUserCheck,
        },
        {
          title: "Total Providers",
          value: stats ? formatNumber(stats.totalProviders) : "—",
          label: "Registered providers",
          Icon: FiBriefcase,
        },
        {
          title: "Total Agents",
          value: stats ? formatNumber(stats.totalAgents) : "—",
          label: "Registered agents",
          Icon: FiUsers,
        },
        {
          title: "Banned Users",
          value: stats ? formatNumber(stats.bannedUsers) : "—",
          label: "Banned accounts",
          Icon: FiUserX,
        },
        {
          title: "Verified Providers",
          value: stats ? formatNumber(stats.verifiedProviders) : "—",
          label: stats
            ? `Out of ${formatNumber(stats.totalProviders)} providers`
            : "Provider verification",
          Icon: FiCheckCircle,
        },
      ],
    },
    {
      title: "Financial Overview",
      description: "Platform revenue, commissions and financial activity.",
      items: [
        {
          title: "Total GMV",
          value: stats ? formatCurrency(stats.totalGMV) : "—",
          label: "Total transaction value",
          Icon: FiTrendingUp,
        },
        {
          title: "Total Commission",
          value: stats ? formatCurrency(stats.totalCommission) : "—",
          label: "Lifetime commission",
          Icon: FiDollarSign,
        },
        {
          title: "Total Agent Fees",
          value: stats ? formatCurrency(stats.totalAgentFees) : "—",
          label: "Collected agent fees",
          Icon: FiCreditCard,
        },
        {
          title: "Platform Net Revenue",
          value: stats ? formatCurrency(stats.totalPlatformNet) : "—",
          label: "Net platform revenue",
          Icon: FiTrendingUp,
        },
        {
          title: "Pending Commission",
          value: stats ? formatCurrency(stats.pendingCommission) : "—",
          label: "Awaiting payment",
          Icon: FiDollarSign,
        },
        {
          title: "Paid Commission",
          value: stats ? formatCurrency(stats.paidCommission) : "—",
          label: "Successfully paid",
          Icon: FiCheckCircle,
        },
        {
          title: "Waived Commission",
          value: stats ? formatCurrency(stats.waivedCommission) : "—",
          label: "Commission waived",
          Icon: FiCreditCard,
        },
      ],
    },
    {
      title: "Platform Operations",
      description: "Provider activity, approvals and platform operations.",
      items: [
        {
          title: "Providers With Outstanding Debt",
          value: stats ? formatNumber(stats.debtedProviders) : "—",
          label: "Providers with unpaid balances",
          Icon: FiUserX,
        },
        {
          title: "Pending Verifications",
          value: stats
            ? formatNumber(stats.pendingVerifications)
            : "—",
          label: "Awaiting provider review",
          Icon: FiCheckCircle,
        },
        {
          title: "Pending Deposits",
          value: stats ? formatNumber(stats.pendingDeposits) : "—",
          label: "Awaiting deposit approval",
          Icon: FiCreditCard,
        },
        {
          title: "Pending Agents",
          value: stats ? formatNumber(stats.pendingAgents) : "—",
          label: "Agent application queue",
          Icon: FiBriefcase,
        },
        {
          title: "Total Jobs",
          value: stats ? formatNumber(stats.jobCount) : "—",
          label: "Total jobs on the platform",
          Icon: FiBriefcase,
        },
      ],
    },
  ];

  const growthData = userGrowth.map((item) => ({
    ...item,
    month: formatMonth(item.month),
  }));

  const approvalData = verification
    ? [
        {
          name: "Approved",
          value: verification.identity.current.verified,
        },
        {
          name: "Rejected",
          value: verification.identity.current.rejected,
        },
      ]
    : [];

  const hasApprovalData = approvalData.some((item) => item.value > 0);

  const volumeData = transactions.map((item) => ({
    month: formatMonth(item.month),
    volume: item.gmv / 1_000_000,
  }));

  return (
    <section className="w-full min-w-0 space-y-6 overflow-hidden sm:space-y-8">
      {/* Statistics Error */}
      {statsError && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-700">{statsError}</p>
          <button
            type="button"
            onClick={() => setRetryCount((prev) => prev + 1)}
            className="w-fit rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
          >
            Try again
          </button>
        </div>
      )}

      {/* Statistics Sections */}
      {statSections.map((section) => (
        <div key={section.title} className="min-w-0 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-[#24364B] sm:text-xl">
              {section.title}
            </h2>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              {section.description}
            </p>
          </div>

          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4 xl:gap-5">
            {section.items.map((item) => (
              <motion.div
                key={item.title}
                whileHover={hoverEffect}
                transition={hoverTransition}
                className="min-w-0 rounded-xl"
              >
                <StatCard
                  title={item.title}
                  value={statsLoading ? "..." : item.value}
                  label={
                    statsLoading
                      ? "Loading statistics..."
                      : item.label
                  }
                  Icon={item.Icon}
                />
              </motion.div>
            ))}
          </div>
        </div>
      ))}

      {/* User Growth and Approval Split */}
      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[1.6fr_1fr] xl:gap-5">
        {/* User Growth */}
        <motion.div
          whileHover={hoverEffect}
          transition={hoverTransition}
          className="min-w-0 rounded-xl"
        >
          <ChartPanel label="Analytics" title="User growth">
            <p className="mb-3 text-sm text-gray-400">
              Historical platform sign-ups
            </p>

            {growthLoading ? (
              <ChartEmptyState message="Loading user growth data..." />
            ) : growthError ? (
              <ChartError
                message={growthError}
                onRetry={() => setRetryCount((prev) => prev + 1)}
              />
            ) : growthData.length ? (
              <div className="h-80 w-full min-w-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={growthData}
                    margin={{
                      top: 10,
                      right: 10,
                      left: -15,
                      bottom: 0,
                    }}
                  >
                    <defs>
                      <linearGradient
                        id="growthGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="5%"
                          stopColor={NAVY}
                          stopOpacity={0.25}
                        />
                        <stop
                          offset="95%"
                          stopColor={NAVY}
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      stroke={GRID}
                      vertical={false}
                    />

                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#94A3B8", fontSize: 11 }}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      allowDecimals={false}
                      tick={{ fill: "#94A3B8", fontSize: 11 }}
                    />

                    <Tooltip />

                    <Area
                      type="monotone"
                      dataKey="totalUsers"
                      name="Total users"
                      stroke={NAVY}
                      fill="url(#growthGradient)"
                      strokeWidth={3}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <ChartEmptyState message="No user growth data is available." />
            )}
          </ChartPanel>
        </motion.div>

        {/* Approval Split */}
        <motion.div
          whileHover={hoverEffect}
          transition={hoverTransition}
          className="min-w-0 rounded-xl"
        >
          <ChartPanel label="Performance" title="Approval split">
            <p className="mb-3 text-sm text-gray-400">
              Provider verification performance
            </p>

            {verificationLoading ? (
              <ChartEmptyState message="Loading approval data..." />
            ) : verificationError ? (
              <ChartError
                message={verificationError}
                onRetry={() => setRetryCount((prev) => prev + 1)}
              />
            ) : verification && hasApprovalData ? (
              <>
                <div className="h-80 w-full min-w-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={approvalData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={70}
                        outerRadius={100}
                        paddingAngle={2}
                      >
                        <Cell fill={NAVY} />
                        <Cell fill={RED} />
                      </Pie>

                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-2 flex flex-wrap justify-center gap-x-6 gap-y-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#24364B]" />
                    <span className="text-xs text-slate-600">
                      Approved
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
                    <span className="text-xs text-slate-600">
                      Rejected
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <ChartEmptyState message="No approval or rejection data is available." />
            )}
          </ChartPanel>
        </motion.div>
      </div>

      {/* Transaction Volume */}
      <motion.div
        whileHover={hoverEffect}
        transition={hoverTransition}
        className="min-w-0 rounded-xl"
      >
        <ChartPanel label="Finance" title="Transaction volume">
          <p className="mb-3 text-sm text-gray-400">
            Monthly GMV in ₦ millions
          </p>

          {transactionsLoading ? (
            <ChartEmptyState message="Loading transaction data..." />
          ) : transactionsError ? (
            <ChartError
              message={transactionsError}
              onRetry={() => setRetryCount((prev) => prev + 1)}
            />
          ) : volumeData.length ? (
            <div className="h-80 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={volumeData}
                  margin={{
                    top: 10,
                    right: 10,
                    left: -15,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid
                    stroke={GRID}
                    vertical={false}
                  />

                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94A3B8", fontSize: 11 }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#94A3B8", fontSize: 11 }}
                  />

                  <Tooltip
                    formatter={(value) => [
                      `₦${Number(value).toFixed(3)}m`,
                      "GMV",
                    ]}
                  />

                  <Bar
                    dataKey="volume"
                    name="GMV"
                    fill={NAVY}
                    radius={[8, 8, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <ChartEmptyState message="No transaction volume data is available." />
          )}
        </ChartPanel>
      </motion.div>
    </section>
  );
}
