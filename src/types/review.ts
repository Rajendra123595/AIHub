import { Timestamp } from 'firebase/firestore';

export interface Review {
  id: string;
  agentId: string;
  userId: string;
  userName: string;
  userImageUrl?: string;
  rating: number;
  title?: string;
  body: string;
  createdAt: Timestamp | { seconds: number; nanoseconds: number };
  updatedAt: Timestamp | { seconds: number; nanoseconds: number };
}

export interface ReviewCreateInput {
  agentId: string;
  rating: number;
  title?: string;
  body: string;
}
