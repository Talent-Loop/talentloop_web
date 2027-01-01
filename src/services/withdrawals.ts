
import api from "./api";

import type {
  WithdrawalQueryParams,
  WithdrawalExportParams,
  WithdrawalListResponse,
  WithdrawalAgentsResponse,
} from "../types/withdrawals";

// Get admin withdrawal records, summary and pagination.
export const getAdminWithdrawals = async (
  params: WithdrawalQueryParams = {}
): Promise<WithdrawalListResponse> => {
  const response = await api.get<WithdrawalListResponse>(
    "/bonus/admin/withdrawals",
    { params }
  );

  return response.data;
};

// Get agents for the withdrawal filter.
export const getWithdrawalAgents = async (): Promise<WithdrawalAgentsResponse> => {
  const response = await api.get<WithdrawalAgentsResponse>(
    "/bonus/admin/withdrawals/agents"
  );

  return response.data;
};

// Export withdrawals as CSV.
export const exportAdminWithdrawals = async (
  params: WithdrawalExportParams = {}
): Promise<Blob> => {
  const response = await api.get(
    "/bonus/admin/withdrawals/export",
    {
      params,
      responseType: "blob",
    }
  );

  return response.data;
};
