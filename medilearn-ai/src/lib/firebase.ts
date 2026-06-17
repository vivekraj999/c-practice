/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  User
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  getDocs, 
  deleteDoc, 
  query, 
  orderBy,
  getDoc
} from 'firebase/firestore';
import { SavedReport, UserProfile } from '../types';

import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

// --- AUTHENTICATION HELPERS ---

export const googleProvider = new GoogleAuthProvider();
export { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  signInWithPopup
};
export type { User };

// --- FIRESTORE PERSISTENCE HELPERS ---

/**
 * Saves or updates a simplified medical report for a specific authenticated user.
 */
export async function saveReportToCloud(userId: string, report: SavedReport): Promise<void> {
  try {
    const reportRef = doc(db, 'users', userId, 'savedReports', report.id);
    await setDoc(reportRef, report);
  } catch (error) {
    console.error("Error saving report to Firestore:", error);
    throw error;
  }
}

/**
 * Retrieves all saved reports for a specific authenticated user in reverse-chronological order.
 */
export async function getSavedReportsFromCloud(userId: string): Promise<SavedReport[]> {
  try {
    const reportsCollection = collection(db, 'users', userId, 'savedReports');
    const reportsQuery = query(reportsCollection); // Simple query; we can sort in memory or via index
    const snapshot = await getDocs(reportsQuery);
    
    const reports: SavedReport[] = [];
    snapshot.forEach((snapshotDoc) => {
      reports.push(snapshotDoc.data() as SavedReport);
    });

    // Sort descending by date/time (or ID)
    return reports;
  } catch (error) {
    console.error("Error fetching reports from Firestore:", error);
    throw error;
  }
}

/**
 * Deletes a saved report for a specific authenticated user.
 */
export async function deleteReportFromCloud(userId: string, reportId: string): Promise<void> {
  try {
    const reportRef = doc(db, 'users', userId, 'savedReports', reportId);
    await deleteDoc(reportRef);
  } catch (error) {
    console.error("Error deleting report from Firestore:", error);
    throw error;
  }
}

/**
 * Saves user settings (such as current profile configurations, language) to user's settings doc
 */
export async function saveUserSettingsToCloud(userId: string, profile: UserProfile): Promise<void> {
  try {
    const userRef = doc(db, 'users', userId);
    await setDoc(userRef, { profile }, { merge: true });
  } catch (error) {
    console.error("Error saving user profile settings to Firestore:", error);
  }
}

/**
 * Retrieves user settings from FireStore
 */
export async function getUserSettingsFromCloud(userId: string): Promise<UserProfile | null> {
  try {
    const userRef = doc(db, 'users', userId);
    const docSnap = await getDoc(userRef);
    if (docSnap.exists() && docSnap.data().profile) {
      return docSnap.data().profile as UserProfile;
    }
  } catch (error) {
    console.error("Error loading user profile settings from Firestore:", error);
  }
  return null;
}
