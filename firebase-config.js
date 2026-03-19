import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyCpz0rsv2rGdcnl_Yu5f59AX6Y3gnMEfw4',
  authDomain: 'midwest-start-group.firebaseapp.com',
  projectId: 'midwest-start-group',
  storageBucket: 'midwest-start-group.firebasestorage.app',
  messagingSenderId: '173937751596',
  appId: '1:173937751596:web:68734e1aeef8f864fb8389',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const db = getFirestore(app);
export const auth = getAuth(app); // Export auth directly from here
export { app };
