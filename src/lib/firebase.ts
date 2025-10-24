
import { initializeApp, getApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBvpHEMyqjenLc6RHO9EBged8MJqOibX0o",
  authDomain: "matchu-b2c-sl-35155662-db55e.firebaseapp.com",
  projectId: "matchu-b2c-sl-35155662-db55e",
  storageBucket: "matchu-b2c-sl-35155662-db55e.appspot.com",
  messagingSenderId: "15041391252",
  appId: "1:15041391252:web:6c64ca70670ad96b582281",
  measurementId: "G-7B77WHXK5M"
};

// A flag to easily check if Firebase is configured.
export const isFirebaseConfigured =
  !!firebaseConfig.apiKey &&
  !!firebaseConfig.authDomain &&
  !!firebaseConfig.projectId &&
  !!firebaseConfig.storageBucket &&
  !!firebaseConfig.messagingSenderId &&
  !!firebaseConfig.appId;

let app: FirebaseApp;
let auth: Auth;
let db: Firestore;
let storage: FirebaseStorage;
let analytics: Promise<Analytics | null>;
let googleProvider: GoogleAuthProvider;
export let firebaseInitializationError: Error | null = null;

// Initialize Firebase only if the configuration is valid.
if (isFirebaseConfigured) {
  try {
    app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
    analytics = isSupported().then(yes => (yes ? getAnalytics(app) : null));
    googleProvider = new GoogleAuthProvider();
  } catch (error: any) {
    console.error("Firebase initialization failed:", error);
    firebaseInitializationError = error;
    // Assign dummy objects to prevent crashes downstream
    app = {} as FirebaseApp;
    auth = {} as Auth;
    db = {} as Firestore;
    storage = {} as FirebaseStorage;
    analytics = Promise.resolve(null);
    googleProvider = {} as GoogleAuthProvider;
  }
} else {
  // If not configured, we cannot initialize.
  app = {} as FirebaseApp;
  auth = {} as Auth;
  db = {} as Firestore;
  storage = {} as FirebaseStorage;
  analytics = Promise.resolve(null);
  googleProvider = {} as GoogleAuthProvider;
}

export { app, auth, db, storage, analytics, googleProvider, signInWithPopup, signOut };
