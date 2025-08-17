// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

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

export { app, auth, db };
