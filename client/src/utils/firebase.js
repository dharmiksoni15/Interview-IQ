
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "interview-iq-github.firebaseapp.com",
  projectId: "interview-iq-github",
  storageBucket: "interview-iq-github.firebasestorage.app",
  messagingSenderId: "982258683234",
  appId: "1:982258683234:web:0e0819ca32ff252a71b03b",
};

const app = initializeApp(firebaseConfig);

const auth = getAuth(app);
const provider = new GoogleAuthProvider();

export { auth, provider };
