import React, { createContext, useState, useEffect, useContext } from 'react';
import { auth } from '../../utils/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, onAuthStateChanged, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import api from '../../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [adminRole, setAdminRole] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    // Check for admin session first
    const storedAdminUser = localStorage.getItem('adminUser');
    const storedAdminRole = localStorage.getItem('adminRole');
    const storedAdminToken = localStorage.getItem('adminToken');
    
    if (storedAdminUser && storedAdminRole && storedAdminToken) {
      try {
        const adminData = JSON.parse(storedAdminUser);
        setAdminRole(storedAdminRole);
        setToken(storedAdminToken);
        setUser({ 
          ...adminData,
          role: storedAdminRole,
          isAdmin: true
        });
        setLoading(false);
        return;
      } catch (error) {
        console.error('Error parsing admin data:', error);
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userToken = await firebaseUser.getIdToken(true);
          localStorage.setItem('token', userToken);
          setToken(userToken);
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
          setToken(null);
          setUser(null);
        }
      } else {
        localStorage.removeItem('token');
        setToken(null);
        setUser(null);
      }
      setLoading(false);
    });
    
    // Only set up Firebase auth listener if not admin
    if (!storedAdminToken) {
      return unsubscribe;
    }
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
      const userToken = await result.user.getIdToken(true);
      localStorage.setItem('token', userToken);
      setToken(userToken);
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
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminUser');
    localStorage.removeItem('adminRole');
    setToken(null);
    setUser(null);
  };

  const role = adminRole || user?.role || 'user';

  return (
    <AuthContext.Provider value={{ user, token, role, loading, login, register, googleLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};
