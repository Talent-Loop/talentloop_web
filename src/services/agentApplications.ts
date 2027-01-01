
import api from "./api";
import type { AgentApplication } from "../types/agentApplications";

// Get all agent applications
export const getAgentApplications = async (
  page = 1,
  limit = 20,
  status?: string
) => {
  const params: Record<string, string | number> = {
    page,
    limit,
  };

  if (status) {
    params.status = status;
  }

  const response = await api.get<{
    success: boolean;
    data: {
      applications: AgentApplication[];
      total: number;
      page: number;
      totalPages: number;
    };
  }>("/admin/agents/applications", {
    params,
  });

  return response.data;
};

// Get a single agent application by ID
export const getAgentApplicationById = async (
  id: string
): Promise<AgentApplication> => {
  const response = await api.get<{
    success: boolean;
    data: AgentApplication;
  }>(`/admin/agents/applications/${id}`);

  return response.data.data;
};

// Approve an agent application
export const approveAgentApplication = async (id: string) => {
  const response = await api.patch(
    `/admin/agents/applications/${id}/approve`
  );

  return response.data;
};

// Reject an agent application
export const rejectAgentApplication = async (
  id: string,
  reviewNote: string
) => {
  const response = await api.patch(
    `/admin/agents/applications/${id}/reject`,
    {
      reviewNote,
    }
  );

  return response.data;
};
