import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase,
  ref,
  set,
  push,
  onValue,
  remove,
  update,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyA_QYHLmtRmzm5ltOZ6yXb2kjVva1faa74",
  authDomain: "alunos-notas-640e8.firebaseapp.com",
  databaseURL: "https://alunos-notas-640e8-default-rtdb.firebaseio.com",
  projectId: "alunos-notas-640e8",
  storageBucket: "alunos-notas-640e8.firebasestorage.app",
  messagingSenderId: "830898444454",
  appId: "1:830898444454:web:a1eb1f3c1564d1cf5a3c67",
  measurementId: "G-XG131XWSR7",
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

console.log("🔥 Firebase Realtime Database conectado!");

export { database, ref, set, push, onValue, remove, update };
