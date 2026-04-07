import { initializeApp } from "firebase/app"
import { getAuth } from "firebase/auth"
import { getFirestore } from "firebase/firestore"

const firebaseConfig = {
  apiKey: "AIzaSyBbpBpSaYrPDgmT-ZRdkay34GXbeXZiXCs",
  authDomain: "reposicao-17c6b.firebaseapp.com",
  projectId: "reposicao-17c6b",
  storageBucket: "reposicao-17c6b.firebasestorage.app",
  messagingSenderId: "896747173680",
  appId: "1:896747173680:web:db288e8f8e54627326baf5",
  measurementId: "G-EEX7QCE9QM"
};

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)