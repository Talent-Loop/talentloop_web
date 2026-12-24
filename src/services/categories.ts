
import api from "./api";

export interface ServiceCategory {
  _id: string;
  name: string;
  category: string;
  slug: string;
  isActive: boolean;
  description: string;
  popularityCount: number;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Professional {
  userId: string;
  profileId: string;
  name: string;
  title: string;
  bio: string;
  city: string;
  rate: number;
  photoUrl: string;
  verified: boolean;
  ratingAvg: number;
  ratingCount: number;
  isRecommended: boolean;
  skills: string[];
  services: string[];
}

export interface ProfessionalsResponse {
  items: Professional[];
  total: number;
  page: number;
  totalPages: number;
  searchedBy?: string;
}

export interface ProfessionalsParams {
  q?: string;
  city?: string;
  page?: number;
  limit?: number;
}

// Fetch service categories
export const getCategories = async (
  category?: string,
  search?: string,
  sort?: string,
  limit = 50
): Promise<ServiceCategory[]> => {
  const params: Record<string, string | number> = { limit };

  if (category) params.category = category;
  if (search) params.search = search;
  if (sort) params.sort = sort;

  const response = await api.get("/services", { params });

  return response.data.data;
};

// Fetch available category names
export const getServiceCategories = async (): Promise<string[]> => {
  const response = await api.get("/services/categories");

  return response.data.data;
};

// Fetch public professionals
export const getPublicProfessionals = async (
  filters: ProfessionalsParams = {}
): Promise<ProfessionalsResponse> => {
  const params: Record<string, string | number> = {
    page: filters.page ?? 1,
    limit: filters.limit ?? 20,
  };

  if (filters.q) params.q = filters.q;
  if (filters.city) params.city = filters.city;

  const response = await api.get("/public/professionals", { params });

  return response.data.data;
};
