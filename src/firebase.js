// Import the functions you need from the SDKs you need
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: "AIzaSyCL7gC2D1brCcgWJLIhiMk23u1r_WdPnac",
  authDomain: "vasy-app.firebaseapp.com",
  databaseURL: "https://vasy-app-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "vasy-app",
  storageBucket: "vasy-app.appspot.com",
  messagingSenderId: "1019058202631",
  appId: "1:1019058202631:web:5a849e446e91354c0622a2",
  measurementId: "G-Y318VZHMVY"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const analytics = getAnalytics(app);
export const googleProvider = new GoogleAuthProvider(); 