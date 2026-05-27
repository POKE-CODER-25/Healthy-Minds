import { FirebaseApp, getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: 'AIzaSyAhK9RlsPmN93MzhKwfrMhWtHTBcuTzAmI',
  authDomain: 'healthy-minds-71967.firebaseapp.com',
  projectId: 'healthy-minds-71967',
  storageBucket: 'healthy-minds-71967.firebasestorage.app',
  messagingSenderId: '1045671999473',
  appId: '1:1045671999473:web:7bdfc683f645c6af823650',
  measurementId: 'G-GYWY7V1DTF',
};

const app: FirebaseApp = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export { app };
