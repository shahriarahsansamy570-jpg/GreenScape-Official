
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyBAFlqPNUmvkwe4to1IbZahQfnp-5k05Qg",
  authDomain: "green-scape-98a3f.firebaseapp.com",
  projectId: "green-scape-98a3f",
  storageBucket: "green-scape-98a3f.firebasestorage.app",
  messagingSenderId: "678430774015",
  appId: "1:678430774015:web:d94b1cc06d7d77870db2ca"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export default app;
