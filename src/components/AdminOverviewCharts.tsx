
import { useEffect, useState } from "react";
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

import ChartPanel from "./ChartPanel";

import {
  getUserGrowth,
  getVerificationPerformance,
  getTransactionVolume,
  type UserGrowthMonth,
  type VerificationPerformance,
  type TransactionVolumeMonth,
} from "../services/platformStats";

const NAVY = "#24364B";
const RED = "#EF4444";
const GRID = "#E5E7EB";

const formatMonth = (value: string) => {
  const [year, month] = value.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);

  return date.toLocaleDateString("en-US", {
    month: "short",
  });
};

const ChartLoading = () => (
  <div className="flex h-80 items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-200 border-t-[#24364B]" />
  </div>
);

const ChartError = ({ onRetry }: { onRetry: () => void }) => (
  <div className="flex h-80 flex-col items-center justify-center gap-3 text-center">
    <p className="text-sm text-gray-500">
      Unable to load chart data.
    </p>
    <button
      onClick={onRetry}
      className="text-sm font-semibold text-[#24364B] hover:underline"
    >
      Try again
    </button>
  </div>
);

const EmptyChart = () => (
  <div className="flex h-80 items-center justify-center text-sm text-gray-400">
    No chart data available yet.
  </div>
);

const AdminOverviewCharts = () => {
  const [growth, setGrowth] = useState<UserGrowthMonth[]>([]);
  const [verification, setVerification] =
    useState<VerificationPerformance | null>(null);
  const [volume, setVolume] = useState<TransactionVolumeMonth[]>([]);

  const [growthLoading, setGrowthLoading] = useState(true);
  const [verificationLoading, setVerificationLoading] = useState(true);
  const [volumeLoading, setVolumeLoading] = useState(true);

  const [growthError, setGrowthError] = useState(false);
  const [verificationError, setVerificationError] = useState(false);
  const [volumeError, setVolumeError] = useState(false);

  const loadGrowth = async () => {
    setGrowthLoading(true);
    setGrowthError(false);

    try {
      const result = await getUserGrowth(12);
      setGrowth(result);
    } catch (error) {
      console.error("User growth error:", error);
      setGrowthError(true);
    } finally {
      setGrowthLoading(false);
    }
  };

  const loadVerification = async () => {
    setVerificationLoading(true);
    setVerificationError(false);

    try {
      const result = await getVerificationPerformance(12);
      setVerification(result);
    } catch (error) {
      console.error("Verification performance error:", error);
      setVerificationError(true);
    } finally {
      setVerificationLoading(false);
    }
  };

  const loadVolume = async () => {
    setVolumeLoading(true);
    setVolumeError(false);

    try {
      const result = await getTransactionVolume(12);
      setVolume(result);
    } catch (error) {
      console.error("Transaction volume error:", error);
      setVolumeError(true);
    } finally {
      setVolumeLoading(false);
    }
  };

  useEffect(() => {
    void loadGrowth();
    void loadVerification();
    void loadVolume();
  }, []);

  const growthData = growth.map((item) => ({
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

  const volumeData = volume.map((item) => ({
    month: formatMonth(item.month),
    volume: item.gmv / 1_000_000,
  }));

  const hasApprovalData = approvalData.some((item) => item.value > 0);

  return (
    <div className="space-y-5">
      {/* User Growth and Approval Split */}
      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-[1.6fr_1fr] xl:gap-5">
        <ChartPanel label="Analytics" title="User growth">
          <p className="mb-3 text-sm text-gray-400">
            Historical platform sign-ups
          </p>

          {growthLoading ? (
            <ChartLoading />
          ) : growthError ? (
            <ChartError onRetry={loadGrowth} />
          ) : growthData.length === 0 ? (
            <EmptyChart />
          ) : (
            <div className="h-80 w-full min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={growthData}
                  margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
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
                    tick={{ fill: "#9CA3AF", fontSize: 12 }}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    allowDecimals={false}
                    tick={{ fill: "#9CA3AF", fontSize: 12 }}
                  />

                  <Tooltip />

                  <Area
                    type="monotone"
                    dataKey="totalUsers"
                    name="Total users"
                    stroke={NAVY}
                    fill="url(#growthGradient)"
                    strokeWidth={3}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </ChartPanel>

        <ChartPanel label="Performance" title="Approval split">
          <p className="mb-3 text-sm text-gray-400">
            Provider verification performance
          </p>

          {verificationLoading ? (
            <ChartLoading />
          ) : verificationError ? (
            <ChartError onRetry={loadVerification} />
          ) : !hasApprovalData ? (
            <EmptyChart />
          ) : (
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

              <div className="flex justify-center gap-6">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#24364B]" />
                  <span className="text-xs text-gray-500">
                    Approved ({verification?.identity.current.verified})
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
                  <span className="text-xs text-gray-500">
                    Rejected ({verification?.identity.current.rejected})
                  </span>
                </div>
              </div>
            </>
          )}
        </ChartPanel>
      </div>

      {/* Transaction Volume */}
      <ChartPanel label="Finance" title="Transaction volume">
        <p className="mb-3 text-sm text-gray-400">
          Monthly GMV in ₦ millions
        </p>

        {volumeLoading ? (
          <ChartLoading />
        ) : volumeError ? (
          <ChartError onRetry={loadVolume} />
        ) : volumeData.length === 0 ? (
          <EmptyChart />
        ) : (
          <div className="h-80 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={volumeData}
                margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
              >
                <CartesianGrid
                  stroke={GRID}
                  vertical={false}
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9CA3AF", fontSize: 12 }}
                />

                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9CA3AF", fontSize: 12 }}
                  tickFormatter={(value) => `${value}`}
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
        )}
      </ChartPanel>
    </div>
  );
};

export default AdminOverviewCharts;
