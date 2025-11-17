'use server';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  updateProfile,
  getAuth,
} from 'firebase/auth';
import { z } from 'zod';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { firebaseConfig } from '@/firebase/config';

const signupSchema = z.object({
  fullName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

type AuthResult = {
  success: boolean;
  error?: string;
};

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
        if ('code' in error) {
            switch ((error as any).code) {
                case 'auth/email-already-in-use':
                    return 'This email is already registered.';
                case 'auth/invalid-email':
                    return 'Please enter a valid email address.';
                case 'auth/weak-password':
                    return 'The password is too weak.';
                case 'auth/user-not-found':
                case 'auth/wrong-password':
                case 'auth/invalid-credential':
                    return 'Invalid email or password.';
                case 'auth/popup-closed-by-user':
                    return 'Sign-in process was cancelled.';
                default:
                    return 'An unknown authentication error occurred.';
            }
        }
        return error.message;
    }
    return 'An unknown error occurred.';
}

function getAuthForServer() {
    const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    return getAuth(app);
}

export async function handleSignUp(values: z.infer<typeof signupSchema>): Promise<AuthResult> {
  const auth = getAuthForServer();
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, values.email, values.password);
    await updateProfile(userCredential.user, {
      displayName: values.fullName,
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function handleSignIn(values: z.infer<typeof loginSchema>): Promise<AuthResult> {
    const auth = getAuthForServer();
  try {
    await signInWithEmailAndPassword(auth, values.email, values.password);
    return { success: true };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function handleGoogleSignIn(): Promise<AuthResult> {
  const auth = getAuthForServer();
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, provider);
    return { success: true };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function handleSignOut(): Promise<AuthResult> {
  const auth = getAuthForServer();
  try {
    await firebaseSignOut(auth);
    return { success: true };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}
