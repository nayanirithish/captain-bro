import React, { createContext, useState, useEffect } from 'react';
import { 
  subscribeToFirebaseAuth,
  sendPhoneOtp,
  verifyPhoneOtp,
  setupRecaptcha,
  logoutFirebase
} from '../firebase/auth';
import { getUserProfileDb, createUserProfileDb, updateUserProfileDb } from '../supabase/database';
import { loginUser as loginSupabaseUser, registerUser } from '../supabase/auth'; // For admin fallback if needed

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = subscribeToFirebaseAuth(async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        try {
          // Check if user exists in Supabase DB
          const profile = await getUserProfileDb(firebaseUser.uid);
          if (profile) {
            setCurrentUser(profile);
          } else {
            // New user, needs profile completion
            setCurrentUser({ 
              uid: firebaseUser.uid, 
              phoneNumber: firebaseUser.phoneNumber,
              isNew: true 
            });
          }
        } catch (err) {
          console.error("Failed to fetch user profile", err);
          setError("Failed to load user profile");
          setCurrentUser(null);
        }
      } else {
        setCurrentUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithPhone = async (phoneNumber, appVerifier) => {
    setLoading(true);
    setError(null);
    try {
      return await sendPhoneOtp(phoneNumber, appVerifier);
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async (confirmationResult, otpCode) => {
    setLoading(true);
    setError(null);
    try {
      return await verifyPhoneOtp(confirmationResult, otpCode);
      // State change is handled by the useEffect listener
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const completeProfile = async (fullName, role) => {
    setLoading(true);
    setError(null);
    try {
      if (!currentUser?.isNew) throw new Error("No pending registration.");
      const profile = await createUserProfileDb(currentUser.uid, {
        full_name: fullName,
        phone: currentUser.phoneNumber,
        role: role
      });
      setCurrentUser(profile);
      return profile;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates) => {
    setLoading(true);
    setError(null);
    try {
      if (!currentUser) throw new Error("Not logged in");
      const updatedProfile = await updateUserProfileDb(currentUser.uid, updates);
      setCurrentUser(updatedProfile);
      return updatedProfile;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  // Fallback for demo logins / email logins
  const register = async (email, password, fullName, phone, role) => {
    setLoading(true);
    setError(null);
    try {
      const userProfile = await registerUser(email, password, fullName, phone, role);
      setCurrentUser(userProfile);
      return userProfile;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmailPassword = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const userProfile = await loginSupabaseUser(email, password);
      setCurrentUser(userProfile);
      return userProfile;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await logoutFirebase();
      setCurrentUser(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    currentUser,
    loading,
    error,
    loginWithPhone,
    verifyOtp,
    setupRecaptcha,
    completeProfile,
    updateProfile,
    register,
    login: loginWithEmailPassword, // Maintain backward compatibility for demo buttons
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
