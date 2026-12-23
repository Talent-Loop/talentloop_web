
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

import StatCard from "../components/StatCard";
import ChartPanel from "../components/ChartPanel";
import {
  getPlatformStats,
  type PlatformStats,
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
  new Intl.NumberFormat("en-NG").format(value);

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);

function ChartEmptyState({ message }: { message: string }) {
  return (
    <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50 px-5 text-center sm:h-72 lg:h-80">
      <p className="max-w-sm text-sm text-slate-500">
        {message}
      </p>
    </div>
  );
}

export default function OverviewPage() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadStats = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await getPlatformStats();

        if (isMounted) {
          setStats(response);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load platform statistics."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadStats();

    return () => {
      isMounted = false;
    };
  }, [retryCount]);

  // All 18 statistics using exact backend property names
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

  return (
    <section className="w-full min-w-0 space-y-6 overflow-hidden sm:space-y-8">

      {/* Error Message */}
      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-red-700">
            {error}
          </p>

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

          {/* Section Heading */}
          <div>
            <h2 className="text-lg font-bold text-[#24364B] sm:text-xl">
              {section.title}
            </h2>

            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              {section.description}
            </p>
          </div>

          {/* Statistics Cards */}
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
                  value={loading ? "..." : item.value}
                  label={
                    loading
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

      {/* Analytics Charts */}
      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[1.6fr_1fr] xl:gap-5">

        {/* User Growth */}
        <motion.div
          whileHover={hoverEffect}
          transition={hoverTransition}
          className="min-w-0 rounded-xl"
        >
          <ChartPanel label="Analytics" title="User growth">
            <p className="mb-4 text-xs text-slate-500 sm:mb-6 sm:text-sm">
              Historical platform sign-ups
            </p>

            {loading ? (
              <ChartEmptyState message="Loading user growth data..." />
            ) : (
              <ChartEmptyState message="Historical user registration data is not currently available from the backend." />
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
            <p className="mb-4 text-xs text-slate-500 sm:mb-6 sm:text-sm">
              Provider verification performance
            </p>

            {loading ? (
              <ChartEmptyState message="Loading approval data..." />
            ) : (
              <ChartEmptyState message="Approval and rejection history is not currently available from the backend." />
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
          <p className="mb-4 text-xs text-slate-500 sm:mb-6 sm:text-sm">
            Historical monthly transaction volume
          </p>

          {loading ? (
            <ChartEmptyState message="Loading transaction data..." />
          ) : (
            <ChartEmptyState message="Monthly transaction history is not currently available from the backend." />
          )}
        </ChartPanel>
      </motion.div>

    </section>
  );
}
