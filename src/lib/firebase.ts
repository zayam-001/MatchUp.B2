
import { initializeApp, getApp, getApps, type FirebaseApp } from "firebase/app";
import { getAuth, type Auth, GoogleAuthProvider, signInWithPopup, signOut, FacebookAuthProvider, RecaptchaVerifier, signInWithPhoneNumber } from "firebase/auth";
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "YOUR_API_KEY", // This will be replaced by the real key
  authDomain: "matchup-mvp-c4bd9.firebaseapp.com",
  projectId: "matchup-mvp-c4bd9",
  storageBucket: "matchup-mvp-c4bd9.appspot.com",
  messagingSenderId: "1082535737398",
  appId: "1:1082535737398:web:b1d22f674e2a3932a35b15",
  measurementId: "G-Z11J29E1JL",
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
