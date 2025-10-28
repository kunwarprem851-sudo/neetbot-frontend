import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyA2thPexX7PAnqbp93wxrmECxWiblJjJy0",
    authDomain: "neetbot-459bc.firebaseapp.com",
    projectId: "neetbot-459bc",
    storageBucket: "neetbot-459bc.firebasestorage.app",
    messagingSenderId: "570901953621",
    appId: "1:570901953621:web:9cfbad98f1fe71c54fe8dc",
    measurementId: "G-RQXFRTP9WG"
  };

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
