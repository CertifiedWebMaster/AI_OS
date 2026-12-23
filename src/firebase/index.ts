import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  setDoc,
  deleteDoc,
  serverTimestamp,
  collection,
  getDocs,
  query,
  where,
  limit,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
      return false;
    }
    return true;
  }
}

export async function signInWithGoogle() {
  return signInWithPopup(auth, googleProvider);
}

export async function signOutUser() {
  return signOut(auth);
}

export async function saveUserSettingsToCloud(
  userId: string,
  payload: { theme: 'dark' | 'light'; wallpaperId: string; customInstructions?: string }
) {
  const path = `users/${userId}/settings/preferences`;
  try {
    await setDoc(doc(db, path), {
      ownerId: userId,
      theme: payload.theme,
      wallpaperId: payload.wallpaperId,
      customInstructions: (payload.customInstructions ?? '').slice(0, 2000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveFileToCloud(
  userId: string,
  file: {
    id: string;
    name: string;
    kind: 'folder' | 'document' | 'spreadsheet' | 'image' | 'video' | 'code';
    drive: 'local' | 'cloud';
    parentId?: string;
    content?: string;
    category?: string;
    summary?: string;
    sizeBytes?: number;
  }
) {
  const safeId = file.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `users/${userId}/files/${safeId}`;
  try {
    await setDoc(doc(db, path), {
      ownerId: userId,
      name: file.name.slice(0, 200),
      kind: file.kind,
      drive: file.drive,
      parentId: (file.parentId ?? 'root').slice(0, 128),
      content: (file.content ?? '').slice(0, 100000),
      category: (file.category ?? 'General').slice(0, 64),
      summary: (file.summary ?? '').slice(0, 2000),
      sizeBytes: Math.max(0, file.sizeBytes ?? 0),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteFileFromCloud(userId: string, fileId: string) {
  const safeId = fileId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `users/${userId}/files/${safeId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveMemoryToCloud(
  userId: string,
  memory: {
    id: string;
    title: string;
    content: string;
    category: 'Preference' | 'Project' | 'Business' | 'Document' | 'Instruction';
  }
) {
  const safeId = memory.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `users/${userId}/memories/${safeId}`;
  try {
    await setDoc(doc(db, path), {
      ownerId: userId,
      title: memory.title.slice(0, 160),
      content: memory.content.slice(0, 4000),
      category: memory.category,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteMemoryFromCloud(userId: string, memoryId: string) {
  const safeId = memoryId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `users/${userId}/memories/${safeId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function appendAuditLogToCloud(
  userId: string,
  entry: {
    id: string;
    actor: string;
    action: string;
    severity: 'info' | 'warning' | 'approval' | 'blocked';
  }
) {
  const safeId = entry.id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  const path = `users/${userId}/auditLogs/${safeId}`;
  try {
    await setDoc(doc(db, path), {
      ownerId: userId,
      actor: entry.actor.slice(0, 120),
      action: entry.action.slice(0, 500),
      severity: entry.severity,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function loadUserMemoriesFromCloud(userId: string) {
  const path = `users/${userId}/memories`;
  try {
    const q = query(collection(db, path), where('ownerId', '==', userId), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Record<string, unknown>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
