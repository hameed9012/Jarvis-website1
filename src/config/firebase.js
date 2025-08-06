import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { CONFIG } from './config';

// Initialize Firebase
const app = initializeApp(CONFIG.FIREBASE_CONFIG);

// Initialize Firebase Authentication and get a reference to the service
export const auth = getAuth(app);
export default app;

