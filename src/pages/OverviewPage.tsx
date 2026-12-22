import { motion } from "framer-motion";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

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

interface StatItem {
  title: string;
  value: string;
  label: string;
  Icon: IconType;
  color?: string;
}

interface GrowthData {
  month: string;
  users: number;
}

interface ApprovalData {
  name: string;
  value: number;
}

interface VolumeData {
  month: string;
  volume: number;
}

const stats: StatItem[] = [
  {
    title: "Total Users",
    value: "1,247",
    label: "+82 this week",
    Icon: FiUsers,
    color: "text-blue-600",
  },
  {
    title: "Active Users",
    value: "1,108",
    label: "88.9% active rate",
    Icon: FiUserCheck,
  },
  {
    title: "Banned Users",
    value: "23",
    label: "Requires review",
    Icon: FiUserX,
    color: "text-red-600",
  },
  {
    title: "Total Commission",
    value: "₦4,582,500",
    label: "Lifetime",
    Icon: FiDollarSign,
  },
  {
    title: "Pending Verifications",
    value: "4",
    label: "Awaiting review",
    Icon: FiCheckCircle,
  },
  {
    title: "Pending Agents",
    value: "3",
    label: "Application queue",
    Icon: FiBriefcase,
  },
  {
    title: "Pending Deposits",
    value: "3",
    label: "Needs approval",
    Icon: FiCreditCard,
  },
  {
    title: "Approval Rate",
    value: "86.9%",
    label: "Last 30 days",
    Icon: FiTrendingUp,
  },
];

const growthData: GrowthData[] = [
  { month: "Nov", users: 180 },
  { month: "Dec", users: 320 },
  { month: "Jan", users: 520 },
  { month: "Feb", users: 740 },
  { month: "Mar", users: 930 },
  { month: "Apr", users: 1120 },
  { month: "May", users: 1247 },
];

const approvalData: ApprovalData[] = [
  { name: "Approved", value: 87 },
  { name: "Rejected", value: 13 },
];

const volumeData: VolumeData[] = [
  { month: "Jan", volume: 12 },
  { month: "Feb", volume: 18 },
  { month: "Mar", volume: 22 },
  { month: "Apr", volume: 28 },
  { month: "May", volume: 24 },
  { month: "Jun", volume: 30 },
  { month: "Jul", volume: 35 },
];

const hoverEffect = {
  y: -5,
  boxShadow: "0px 12px 28px rgba(15, 23, 42, 0.12)",
};

const hoverTransition = {
  type: "spring" as const,
  stiffness: 300,
  damping: 20,
};

export default function OverviewPage() {
  return (
    <section className="w-full min-w-0 space-y-5 overflow-hidden sm:space-y-6">

      {/* Statistics Cards */}
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4 xl:gap-5">
        {stats.map((item) => (
          <motion.div
            key={item.title}
            whileHover={hoverEffect}
            transition={hoverTransition}
            className="min-w-0 rounded-xl"
          >
            <StatCard
              title={item.title}
              value={item.value}
              label={item.label}
              Icon={item.Icon}
            />
          </motion.div>
        ))}
      </div>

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
              Cumulative platform sign-ups, last 7 months
            </p>

            <div className="h-64 min-w-0 sm:h-72 lg:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={growthData}
                  margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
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
                        offset="0%"
                        stopColor="#24364B"
                        stopOpacity={0.25}
                      />
                      <stop
                        offset="100%"
                        stopColor="#24364B"
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>

                  <CartesianGrid stroke="#E5E7EB" vertical={false} />

                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11 }}
                    interval="preserveStartEnd"
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fontSize: 11 }}
                    width={42}
                  />

                  <Tooltip />

                  <Area
                    type="monotone"
                    dataKey="users"
                    stroke="#24364B"
                    fill="url(#growthGradient)"
                    strokeWidth={3}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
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
              Last 30 days
            </p>

            <div className="h-64 min-w-0 sm:h-72 lg:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={approvalData}
                    innerRadius="48%"
                    outerRadius="72%"
                    dataKey="value"
                    paddingAngle={2}
                  >
                    <Cell fill="#24364B" />
                    <Cell fill="#EF4444" />
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap justify-center gap-x-6 gap-y-3 text-xs font-semibold text-slate-700 sm:gap-8 sm:text-sm">
              <div className="flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 rounded-full bg-green-500" />
                <span>Approved</span>
              </div>

              <div className="flex items-center gap-2">
                <span className="h-3 w-3 shrink-0 rounded-full bg-red-500" />
                <span>Rejected</span>
              </div>
            </div>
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
            Monthly GMV in ₦ millions
          </p>

          <div className="h-64 min-w-0 sm:h-72 lg:h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={volumeData}
                margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
              >
                <CartesianGrid stroke="#E5E7EB" vertical={false} />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fontSize: 11 }}
                  width={42}
                />

                <Tooltip />

                <Bar
                  dataKey="volume"
                  fill="#24364B"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartPanel>
      </motion.div>
    </section>
  );
}
