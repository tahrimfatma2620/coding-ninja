import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, onSnapshot, query, orderBy, serverTimestamp, updateDoc, doc, increment, writeBatch } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Only initialize if we have a config (fallback to mock otherwise)
const app = firebaseConfig.apiKey ? initializeApp(firebaseConfig) : null;
const db = app ? getFirestore(app) : null;
const auth = app ? getAuth(app) : null;
const provider = new GoogleAuthProvider();

let mockAuthUser = null;
let authStateListener = null;

const checkMockAdmin = (email, password) => {
  if (email === 'admin@gmail.com' && password === 'admin123') {
    return { uid: 'mock-admin', email, displayName: 'Admin User', photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin' };
  }
  return { uid: 'mock-user-' + Date.now(), email, displayName: email.split('@')[0], photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + email };
};

export async function loginWithEmail(email, password) {
  if (email === 'admin@gmail.com' && password === 'admin') {
    mockAuthUser = { uid: 'hardcoded-admin', email: 'admin@gmail.com', displayName: 'Admin User', photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin' };
    if (authStateListener) authStateListener(mockAuthUser);
    return mockAuthUser;
  }

  if (!auth) {
    console.warn('Firebase not configured. Mocking email login.');
    mockAuthUser = checkMockAdmin(email, password);
    if (authStateListener) authStateListener(mockAuthUser);
    return mockAuthUser;
  }
  const result = await signInWithEmailAndPassword(auth, email, password);
  return result.user;
}

export async function signupWithEmail(email, password) {
  if (!auth) {
    console.warn('Firebase not configured. Mocking email signup.');
    mockAuthUser = checkMockAdmin(email, password);
    if (authStateListener) authStateListener(mockAuthUser);
    return mockAuthUser;
  }
  const result = await createUserWithEmailAndPassword(auth, email, password);
  return result.user;
}

export async function signInWithGoogle() {
  if (!auth) {
    console.warn('Firebase not configured. Mocking admin sign in.');
    mockAuthUser = { uid: 'mock-admin', email: 'admin@gmail.com', displayName: 'Admin User', photoURL: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin' };
    if (authStateListener) authStateListener(mockAuthUser);
    return mockAuthUser;
  }
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error) {
    console.error('Error signing in:', error);
    throw error;
  }
}

export async function logOut() {
  if (mockAuthUser && mockAuthUser.uid === 'hardcoded-admin') {
    mockAuthUser = null;
    if (authStateListener) authStateListener(null);
    return;
  }
  
  if (!auth) {
    mockAuthUser = null;
    if (authStateListener) authStateListener(null);
    return;
  }
  if (auth) return await signOut(auth);
}

export function subscribeToAuth(callback) {
  authStateListener = callback;
  if (auth) {
    return onAuthStateChanged(auth, (user) => {
      // If we are logged in with hardcoded admin, ignore firebase real auth state
      if (mockAuthUser && mockAuthUser.uid === 'hardcoded-admin') {
        callback(mockAuthUser);
      } else {
        callback(user);
      }
    });
  } else {
    // Mock auth starts as logged out.
    callback(mockAuthUser);
    return () => { authStateListener = null; };
  }
}

// Mock Data Store (if Firebase isn't configured)
let mockIssues = [
  { id: '1', title: 'Pothole on Main St', category: 'Pothole', severity: 'High', description: 'Large pothole causing traffic slowdowns.', location: { lat: 37.7749, lng: -122.4194 }, votes: 12, status: 'Open', timestamp: new Date(Date.now() - 86400000).toISOString() },
  { id: '2', title: 'Broken Streetlight', category: 'Streetlight', severity: 'Medium', description: 'Light flickering on corner of 5th and Oak.', location: { lat: 37.7739, lng: -122.4312 }, votes: 5, status: 'In Progress', timestamp: new Date(Date.now() - 172800000).toISOString() },
  { id: '3', title: 'Overflowing Trash', category: 'Waste', severity: 'Low', description: 'Public bin needs emptying near the park entrance.', location: { lat: 37.7680, lng: -122.4200 }, votes: 2, status: 'Resolved', timestamp: new Date(Date.now() - 345600000).toISOString() }
];

const generateTrackingId = () => 'CH-' + Math.random().toString(36).substr(2, 4).toUpperCase();

export async function submitIssue(issueData) {
  const trackingId = generateTrackingId();
  if (db) {
    const issuesRef = collection(db, 'issues');
    const docRef = await addDoc(issuesRef, {
      ...issueData,
      trackingId,
      votes: 0,
      status: 'Open',
      timestamp: serverTimestamp()
    });
    return { ...issueData, trackingId, id: docRef.id };
  } else {
    console.warn('Firebase not configured. Storing mock issue.');
    const newIssue = { ...issueData, id: Date.now().toString(), trackingId, votes: 0, status: 'Open', timestamp: new Date().toISOString() };
    mockIssues = [newIssue, ...mockIssues];
    return newIssue;
  }
}

export async function getIssueByTrackingId(trackingId) {
  if (db) {
    const q = query(collection(db, 'issues'));
    const snapshot = await getDocs(q);
    const issue = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })).find(i => i.trackingId === trackingId);
    return issue || null;
  } else {
    return mockIssues.find(i => i.trackingId === trackingId) || null;
  }
}

export function subscribeToIssues(callback) {
  if (db) {
    const q = query(collection(db, 'issues'), orderBy('timestamp', 'desc'));
    return onSnapshot(q, (snapshot) => {
      const issues = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      callback(issues);
    });
  } else {
    console.warn('Firebase not configured. Subscribing to mock issues.');
    // Initial call
    callback([...mockIssues]);
    // Mock updates
    const interval = setInterval(() => {
      callback([...mockIssues]);
    }, 2000);
    return () => clearInterval(interval); // Unsubscribe function
  }
}

export async function upvoteIssue(issueId) {
  if (db) {
    const issueRef = doc(db, 'issues', issueId);
    await updateDoc(issueRef, {
      votes: increment(1)
    });
  } else {
    const issue = mockIssues.find(i => i.id === issueId);
    if (issue) issue.votes += 1;
  }
}

export async function updateIssue(id, updates) {
  if (db) {
    const issueRef = doc(db, 'issues', id);
    await updateDoc(issueRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
  } else {
    const index = mockIssues.findIndex(i => i.id === id);
    if (index !== -1) {
      mockIssues[index] = { ...mockIssues[index], ...updates };
    }
  }
}

export const clearAllIssues = async () => {
  if (db) {
    const q = query(collection(db, 'issues'));
    const snapshot = await getDocs(q);
    const batch = writeBatch(db);
    snapshot.docs.forEach((document) => {
      batch.delete(document.ref);
    });
    await batch.commit();
  } else {
    mockIssues = [];
  }
};
