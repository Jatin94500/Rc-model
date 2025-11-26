import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AuthCallback = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  useEffect(() => {
    console.log('AuthCallback mounted');
    console.log('Full URL:', window.location.href);
    console.log('Hash:', window.location.hash);
    
    const hash = window.location.hash.substring(1);
    const params = new URLSearchParams(hash);
    const token = params.get('token');
    const userStr = params.get('user');

    console.log('Token:', token);
    console.log('User string:', userStr);

    if (token && userStr) {
      try {
        const user = JSON.parse(decodeURIComponent(userStr));
        console.log('Parsed user:', user);
        
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));
        if (login) login(user, token);
        
        const redirectTo = sessionStorage.getItem('redirectAfterLogin') || '/';
        sessionStorage.removeItem('redirectAfterLogin');
        
        console.log('Redirecting to:', redirectTo);
        setTimeout(() => navigate(redirectTo, { replace: true }), 100);
      } catch (error) {
        console.error('Auth callback error:', error);
        navigate('/login?error=auth_failed');
      }
    } else {
      console.log('No token or user found, redirecting to login');
      navigate('/login?error=auth_failed');
    }
  }, [navigate, login]);

  return (
    <div className="container text-center py-5">
      <div className="spinner-border text-warning" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
      <p className="mt-3">Completing sign in...</p>
    </div>
  );
};

export default AuthCallback;
