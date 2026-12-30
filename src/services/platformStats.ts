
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

export interface UserGrowthMonth {
  month: string;
  newUsers: number;
  clients: number;
  providers: number;
  agents: number;
  totalUsers: number;
}

export interface VerificationPerformance {
  identity: {
    current: {
      verified: number;
      pending: number;
      rejected: number;
      unverified: number;
    };
    approvalRatePercent: number;
    monthly: {
      month: string;
      approved: number;
      rejected: number;
    }[];
  };
  agentApplications: {
    approved: number;
    rejected: number;
    pending: number;
    approvalRatePercent: number;
  };
}

export interface TransactionVolumeMonth {
  month: string;
  jobs: number;
  gmv: number;
  commissionPaid: number;
  commissionPending: number;
  agentFees: number;
  platformNet: number;
}

export const getPlatformStats = async (): Promise<PlatformStats> => {
  const response = await api.get("/admin/stats");
  return response.data.data as PlatformStats;
};

export const getUserGrowth = async (
  months = 12
): Promise<UserGrowthMonth[]> => {
  const response = await api.get(
    `/admin/analytics/user-growth?months=${months}`
  );

  return response.data.data.months as UserGrowthMonth[];
};

export const getVerificationPerformance = async (
  months = 12
): Promise<VerificationPerformance> => {
  const response = await api.get(
    `/admin/analytics/verification-performance?months=${months}`
  );

  return response.data.data as VerificationPerformance;
};

export const getTransactionVolume = async (
  months = 12
): Promise<TransactionVolumeMonth[]> => {
  const response = await api.get(
    `/admin/analytics/transaction-volume?months=${months}`
  );

  return response.data.data.months as TransactionVolumeMonth[];
};
