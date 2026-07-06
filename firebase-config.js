import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

// Production Firebase Config
const prodConfig = {
  apiKey: 'AIzaSyCpz0rsv2rGdcnl_Yu5f59AX6Y3gnMEfw4',
  authDomain: 'midwest-start-group.firebaseapp.com',
  projectId: 'midwest-start-group',
  storageBucket: 'midwest-start-group.firebasestorage.app',
  messagingSenderId: '173937751596',
  appId: '1:173937751596:web:68734e1aeef8f864fb8389',
};

// Development Firebase Config
const devConfig = {
  apiKey: 'AIzaSyBbl_gLccmLf_SdKcUHX6vSBkfAbdpRxtE',
  authDomain: 'midwest-star-group-web-dev.firebaseapp.com',
  projectId: 'midwest-star-group-web-dev',
  storageBucket: 'midwest-star-group-web-dev.firebasestorage.app',
  messagingSenderId: '25997061786',
  appId: '1:25997061786:web:3a7838f7fa85e02a1d3923',
  measurementId: 'G-BH14E9LQYY',
};

// Use prod config only for production Vercel URL, dev for everything else
const isProd = window.location.hostname === 'midwest-star-group-web.vercel.app';
console.log('isProd: ', isProd);
const firebaseConfig = isProd ? prodConfig : devConfig;

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);
export { app };
