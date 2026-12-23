
import api from "./api";

export interface PlatformStats {
  totalUsers: number;
  totalClients: number;
  totalProviders: number;
  totalAgents: number;
  bannedUsers: number;
  verifiedProviders: number;
  debtedProviders: number;
  pendingVerifications: number;
  pendingDeposits: number;
  pendingAgents: number;
  totalGMV: number;
  totalCommission: number;
  totalAgentFees: number;
  totalPlatformNet: number;
  pendingCommission: number;
  paidCommission: number;
  waivedCommission: number;
  jobCount: number;
}

export const getPlatformStats = async (): Promise<PlatformStats> => {
  const response = await api.get<{
    success: boolean;
    data: PlatformStats;
  }>("/admin/stats");

  if (!response.data?.data) {
    throw new Error("Unable to retrieve platform statistics.");
  }

  return response.data.data;
};
