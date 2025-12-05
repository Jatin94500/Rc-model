import React, { createContext, useState, useEffect, useContext } from 'react';
import { auth } from '../../utils/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import api from '../../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const token = await firebaseUser.getIdToken(true);
          localStorage.setItem('token', token);
          setUser({ 
            uid: firebaseUser.uid, 
            email: firebaseUser.email, 
            displayName: firebaseUser.displayName || 'User', 
            photoURL: firebaseUser.photoURL,
            getIdToken: () => firebaseUser.getIdToken(true)
          });
        } catch (error) {
          console.error('Auth error:', error);
          localStorage.removeItem('token');
          setUser(null);
        }
      } else {
        localStorage.removeItem('token');
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async (email, password) => {
    await signInWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
  };

  const register = async (email, password, name) => {
    const result = await createUserWithEmailAndPassword(auth, email.trim().toLowerCase(), password);
    await result.user.updateProfile({ displayName: name });
    
    // Save user to database
    const { getDatabase, ref, set } = await import('firebase/database');
    const db = getDatabase();
    await set(ref(db, `users/${result.user.uid}`), {
      email: result.user.email,
      displayName: name,
      role: 'user',
      createdAt: Date.now()
    });
  };

  const googleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({
        prompt: 'select_account'
      });
      const result = await signInWithPopup(auth, provider);
      const token = await result.user.getIdToken(true);
      localStorage.setItem('token', token);
      setUser({ 
        uid: result.user.uid, 
        email: result.user.email, 
        displayName: result.user.displayName || 'User', 
        photoURL: result.user.photoURL,
        getIdToken: () => result.user.getIdToken(true)
      });
      return result;
    } catch (error) {
      console.error('Google login error:', error);
      throw error;
    }
  };

  const logout = async () => {
    await signOut(auth);
    localStorage.removeItem('token');
    setUser(null);
  };

  const token = localStorage.getItem('token');

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, googleLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
