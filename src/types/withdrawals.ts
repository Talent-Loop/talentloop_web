
export type WithdrawalStatus = "pending" | "paid" | "failed";

export interface WithdrawalAgent {
  id: string;
  name: string;
}

export interface WithdrawalSummary {
  totalAmount: number;
  completedAmount: number;
  pendingAmount: number;
  failedAmount: number;
}

// The exact withdrawal record fields will be added
// when the backend provides a populated example.
export type WithdrawalRecord = Record<string, unknown>;

export interface WithdrawalQueryParams {
  page?: number;
  limit?: number;
  from?: string;
  to?: string;
  agentId?: string;
  status?: WithdrawalStatus;
}

export interface WithdrawalExportParams {
  from?: string;
  to?: string;
  status?: WithdrawalStatus;
}

export interface WithdrawalListData {
  items: WithdrawalRecord[];
  summary: WithdrawalSummary;
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  timestamp?: string;
  path?: string;
}

export type WithdrawalListResponse =
  ApiResponse<WithdrawalListData>;

export type WithdrawalAgentsResponse =
  ApiResponse<WithdrawalAgent[]>;
