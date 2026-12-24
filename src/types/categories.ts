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