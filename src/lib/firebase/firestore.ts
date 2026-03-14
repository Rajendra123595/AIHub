import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  DocumentSnapshot,
  Timestamp,
} from 'firebase/firestore';
import { db } from './client';
import type { Agent, AgentCreateInput } from '@/types/agent';
import type { Review, ReviewCreateInput } from '@/types/review';

const AGENTS = 'agents';
const REVIEWS = 'reviews';
const FAVORITES = 'favorites';

export async function getAgentById(agentId: string): Promise<Agent | null> {
  const ref = doc(db, AGENTS, agentId);
  const snap = await getDoc(ref);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as Agent;
}

export async function getAgents(params: {
  category?: string;
  limit?: number;
  cursor?: DocumentSnapshot;
  status?: 'published';
}) {
  const q = query(
    collection(db, AGENTS),
    where('status', '==', params.status ?? 'published'),
    ...(params.category ? [where('category', '==', params.category)] : []),
    orderBy('updatedAt', 'desc'),
    limit(params.limit ?? 20)
  );
  const snapshot = await getDocs(q);
  const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Agent));
  const last = snapshot.docs[snapshot.docs.length - 1];
  return { data, nextCursor: last };
}

/** Fetch published agents whose category is in the given list (e.g. for AI search). Max 30 categories (Firestore "in" limit). */
export async function getAgentsByCategories(
  categories: string[],
  limitCount = 80
): Promise<Agent[]> {
  const normalized = categories
    .map((c) => (c || '').toLowerCase().trim())
    .filter(Boolean)
    .slice(0, 30);
  if (normalized.length === 0) return [];
  const q = query(
    collection(db, AGENTS),
    where('status', '==', 'published'),
    where('category', 'in', normalized),
    limit(limitCount)
  );
  const snapshot = await getDocs(q);
  const data = snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Agent));
  return data;
}

export async function getAgentsByCreator(creatorId: string, limitCount = 50) {
  const q = query(
    collection(db, AGENTS),
    where('creatorId', '==', creatorId),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Agent));
}

export async function createAgent(
  creatorId: string,
  creatorName: string,
  input: AgentCreateInput
): Promise<string> {
  const ref = collection(db, AGENTS);
  const now = Timestamp.now();
  const docRef = await addDoc(ref, {
    ...input,
    creatorId,
    creatorName,
    rating: 0,
    reviewCount: 0,
    favoriteCount: 0,
    createdAt: now,
    updatedAt: now,
    status: input.status ?? 'published',
  });
  return docRef.id;
}

export async function updateAgent(
  agentId: string,
  data: Partial<AgentCreateInput>
) {
  await updateDoc(doc(db, AGENTS, agentId), {
    ...data,
    updatedAt: Timestamp.now(),
  });
}

export async function deleteAgent(agentId: string) {
  await deleteDoc(doc(db, AGENTS, agentId));
}

export async function getReviews(agentId: string, limitCount = 20) {
  const q = query(
    collection(db, REVIEWS),
    where('agentId', '==', agentId),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Review));
}

export async function addReview(
  agentId: string,
  userId: string,
  userName: string,
  input: Omit<ReviewCreateInput, 'agentId'>
) {
  const ref = collection(db, REVIEWS);
  const now = Timestamp.now();
  await addDoc(ref, {
    agentId,
    userId,
    userName,
    ...input,
    createdAt: now,
    updatedAt: now,
  });
}

export async function getFavoritesByUser(userId: string): Promise<string[]> {
  const q = query(
    collection(db, FAVORITES),
    where('userId', '==', userId),
    orderBy('createdAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => (d.data() as { agentId: string }).agentId);
}

export async function toggleFavorite(userId: string, agentId: string) {
  const q = query(
    collection(db, FAVORITES),
    where('userId', '==', userId),
    where('agentId', '==', agentId)
  );
  const snapshot = await getDocs(q);
  if (snapshot.empty) {
    await addDoc(collection(db, FAVORITES), {
      userId,
      agentId,
      createdAt: Timestamp.now(),
    });
    return true;
  } else {
    await deleteDoc(snapshot.docs[0].ref);
    return false;
  }
}
