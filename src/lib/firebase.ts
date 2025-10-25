
import { initializeApp, getApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth, GoogleAuthProvider, signInWithPopup, signOut, FacebookAuthProvider } from "firebase/auth";
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB2RcU9s9Z4F2Z4sZ4YyXw3V2U3sXyYvYw",
  authDomain: "matchup-mvp-c4bd9.firebaseapp.com",
  projectId: "matchup-mvp-c4bd9",
  storageBucket: "matchup-mvp-c4bd9.appspot.com",
  messagingSenderId: "383921549495",
  appId: "1:383921549495:web:86f6c99c8abf4897f1f0a8",
  measurementId: "G-9XG99V6MQ3"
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
let facebookProvider: FacebookAuthProvider;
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
    facebookProvider = new FacebookAuthProvider();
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
    facebookProvider = {} as FacebookAuthProvider;
  }
} else {
  // If not configured, we cannot initialize.
  app = {} as FirebaseApp;
  auth = {} as Auth;
  db = {} as Firestore;
  storage = {} as FirebaseStorage;
  analytics = Promise.resolve(null);
  googleProvider = {} as GoogleAuthProvider;
  facebookProvider = {} as FacebookAuthProvider;
}

export { app, auth, db, storage, analytics, googleProvider, facebookProvider, signInWithPopup, signOut };

