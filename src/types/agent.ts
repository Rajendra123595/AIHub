import { Timestamp } from 'firebase/firestore';

export type AgentStatus = 'draft' | 'published';

export interface Agent {
  id: string;
  name: string;
  slug: string;
  description: string;
  longDescription?: string;
  category: string;
  tags: string[];
  creatorId: string;
  creatorName: string;
  creatorEmail?: string;
  logoUrl?: string;
  websiteUrl?: string;
  apiDocsUrl?: string;
  rating: number;
  reviewCount: number;
  favoriteCount: number;
  createdAt: Timestamp | { seconds: number; nanoseconds: number };
  updatedAt: Timestamp | { seconds: number; nanoseconds: number };
  status: AgentStatus;
}

export interface AgentCreateInput {
  name: string;
  slug: string;
  description: string;
  longDescription?: string;
  category: string;
  tags: string[];
  logoUrl?: string;
  websiteUrl?: string;
  apiDocsUrl?: string;
  status?: AgentStatus;
}
