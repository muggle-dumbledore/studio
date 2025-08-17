// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, enableIndexedDbPersistence } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "interviewos-xhiec",
  "appId": "1:575352044088:web:c8d9a2ec5bca8116a7c4cd",
  "storageBucket": "interviewos-xhiec.firebasestorage.app",
  "apiKey": "AIzaSyCZPvTPvzqmfsTpjtTSt88srwNrKuXGzv0",
  "authDomain": "interviewos-xhiec.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "575352044088"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

// Enable offline persistence
enableIndexedDbPersistence(db)
  .catch((err) => {
    if (err.code == 'failed-precondition') {
      // Multiple tabs open, persistence can only be enabled
      // in one tab at a time.
      console.warn('Firestore persistence failed: Multiple tabs open.');
    } else if (err.code == 'unimplemented') {
      // The current browser does not support all of the
      // features required to enable persistence
      console.warn('Firestore persistence not available in this browser.');
    }
  });


export { app, auth, db };
