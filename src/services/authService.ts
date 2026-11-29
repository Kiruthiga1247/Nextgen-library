import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';
import { demoStore } from './demoStore';
import type { RegisterFormData } from '../schemas';
import type { AppUser } from '../types';

export const authService = {
  async register(data: Omit<RegisterFormData, 'confirmPassword'>) {
    if (!isFirebaseConfigured) {
      return demoStore.register(data);
    }
    const credential = await createUserWithEmailAndPassword(
      auth,
      data.email,
      data.password
    );
    const { uid } = credential.user;

    await updateProfile(credential.user, { displayName: data.displayName });

    // Create user profile document (role is always 'student' on self-register)
    await setDoc(doc(db, 'users', uid), {
      displayName: data.displayName,
      email: data.email,
      studentId: data.studentId ?? '',
      role: 'student',
      createdAt: serverTimestamp(),
    });

    return credential.user;
  },

  async login(email: string, password: string) {
    if (!isFirebaseConfigured) {
      return demoStore.login(email, password);
    }
    return signInWithEmailAndPassword(auth, email, password);
  },

  async logout() {
    if (!isFirebaseConfigured) {
      demoStore.logout();
      return;
    }
    return signOut(auth);
  },

  async getStudents(): Promise<AppUser[]> {
    if (!isFirebaseConfigured) {
      return demoStore.getStudents();
    }
    const snap = await getDocs(query(collection(db, 'users'), where('role', '==', 'student')));
    return snap.docs.map((d) => ({ uid: d.id, ...d.data() } as AppUser));
  },
};
