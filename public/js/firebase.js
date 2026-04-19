// public/js/firebase.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDjNdYfmm89Ivrk0veZcFL1KsdXuWI-cM0",
  authDomain: "nestigo-29a9b.firebaseapp.com",
   projectId: "nestigo-29a9b",
  storageBucket: "nestigo-29a9b.firebasestorage.app",
  messagingSenderId: "794152029402",
   appId: "1:794152029402:web:428fc7a12d11c0f727a9e3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export auth (THIS is what you need for OTP)
export const auth = getAuth(app);