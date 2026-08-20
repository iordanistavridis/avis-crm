import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyAcncgr6mhQjI8EX088x7sleKZ2nDp9FI",
  authDomain: "avis-crm-b8d0b.firebaseapp.com",
  databaseURL: "https://avis-crm-b8d0b-default-rtdb.firebaseio.com",
  projectId: "avis-crm-b8d0b",
  storageBucket: "avis-crm-b8d0b.firebasestorage.app",
  messagingSenderId: "1068850626962",
  appId: "1:1068850626962:web:6d0d55bcbd1d196f5a814b"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);