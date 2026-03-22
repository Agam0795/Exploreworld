import { initializeApp, getApps } from 'firebase/app';
import { config } from '../../constants/config';

const firebaseConfig = {
  apiKey:            config.firebase.apiKey,
  authDomain:        config.firebase.authDomain,
  projectId:         config.firebase.projectId,
  storageBucket:     config.firebase.storageBucket,
  messagingSenderId: config.firebase.messagingSenderId,
  appId:             config.firebase.appId,
};

// Prevent duplicate initialization during hot reload
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export default app;
