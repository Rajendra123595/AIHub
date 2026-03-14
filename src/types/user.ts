import type { Timestamp } from 'firebase/firestore';

export interface AppUser {
  id: string;
  email: string;
  name: string;
  imageUrl?: string;
  createdAt: Timestamp | { seconds: number; nanoseconds: number };
  updatedAt: Timestamp | { seconds: number; nanoseconds: number };
}
