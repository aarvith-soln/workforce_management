import { signInWithEmailAndPassword, signOut as fbSignOut } from 'firebase/auth';
import { firebaseAuth, isFirebaseConfigured } from './firebase';

export async function getIdToken(): Promise<string | null> {
  if (!isFirebaseConfigured || !firebaseAuth?.currentUser) {
    return null;
  }
  return firebaseAuth.currentUser.getIdToken();
}

export async function loginWithEmail(email: string, password: string) {
  if (!isFirebaseConfigured || !firebaseAuth) {
    throw new Error('Firebase Authentication is not configured in environment variables.');
  }
  return signInWithEmailAndPassword(firebaseAuth, email, password);
}

export async function logoutFirebase() {
  if (isFirebaseConfigured && firebaseAuth) {
    await fbSignOut(firebaseAuth);
  }
}
