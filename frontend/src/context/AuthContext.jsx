import { createContext, useContext, useState, useEffect } from 'react';
import { subscribeToAuth, signInWithGoogle, logOut, loginWithEmail, signupWithEmail } from '../lib/firebase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = subscribeToAuth((currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    try {
      await signInWithGoogle();
    } catch (error) {
      console.error(error);
      throw error;
    }
  };

  const logout = async () => {
    await logOut();
  };

  const isAdmin = user?.email === 'admin@gmail.com';

  return (
    <AuthContext.Provider value={{ user, isAdmin, loginWithGoogle, loginWithEmail, signupWithEmail, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
