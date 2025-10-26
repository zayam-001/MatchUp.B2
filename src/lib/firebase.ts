
import { initializeApp, getApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth, GoogleAuthProvider, signInWithPopup, signOut, FacebookAuthProvider, RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyB0hFBLMqvG4RAR_Ck7WeGvU_GTXqbtH2E",
  authDomain: "matchup-beta-65037801-78066.firebaseapp.com",
  projectId: "matchup-beta-65037801-78066",
  storageBucket: "matchup-beta-65037801-78066.appspot.com",
  messagingSenderId: "1048132426741",
  appId: "1:1048132426741:web:d3af2f5cdc1e39d9119ebc"
};

// A flag to easily check if Firebase is configured.
export const isFirebaseConfigured =
  !!firebaseConfig.apiKey &&
  firebaseConfig.apiKey !== 'YOUR_API_KEY' &&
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
   firebaseInitializationError = new Error("Firebase configuration is missing or incomplete.");
  app = {} as FirebaseApp;
  auth = {} as Auth;
  db = {} as Firestore;
  storage = {} as FirebaseStorage;
  analytics = Promise.resolve(null);
  googleProvider = {} as GoogleAuthProvider;
  facebookProvider = {} as FacebookAuthProvider;
}

export { app, auth, db, storage, analytics, googleProvider, facebookProvider, signInWithPopup, signOut, RecaptchaVerifier, signInWithPhoneNumber };
