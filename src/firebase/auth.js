import { 
  RecaptchaVerifier, 
  signInWithPhoneNumber, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { auth, isMockFirebase } from './firebaseClient';

/**
 * Subscribes to Firebase Auth state changes.
 */
export const subscribeToFirebaseAuth = (callback) => {
  if (isMockFirebase) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
};

/**
 * Initializes the RecaptchaVerifier on a specific DOM element.
 */
export const setupRecaptcha = (containerId) => {
  if (isMockFirebase) return null;
  
  if (window.recaptchaVerifier) {
    try {
      window.recaptchaVerifier.clear();
    } catch (e) {
      console.error("Error clearing recaptcha", e);
    }
    window.recaptchaVerifier = null;
  }
  
  window.recaptchaVerifier = new RecaptchaVerifier(auth, containerId, {
    size: 'invisible',
    callback: (response) => {
      // reCAPTCHA solved
    },
    'expired-callback': () => {
      // Response expired. Ask user to solve reCAPTCHA again.
    }
  });
  
  return window.recaptchaVerifier;
};

/**
 * Sends a phone OTP via Firebase
 */
export const sendPhoneOtp = async (phoneNumber, appVerifier) => {
  if (isMockFirebase) {
    // Mock successful OTP send
    return { verificationId: 'mock-vid' };
  }
  
  try {
    const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
    return confirmationResult;
  } catch (error) {
    console.error('Error during signInWithPhoneNumber', error);
    throw error;
  }
};

/**
 * Verifies the OTP code
 */
export const verifyPhoneOtp = async (confirmationResult, otpCode) => {
  if (isMockFirebase) {
    if (otpCode !== '123456') throw new Error('Invalid Mock OTP');
    return { user: { uid: 'mock-uid', phoneNumber: '+919999999999' } };
  }
  
  try {
    const result = await confirmationResult.confirm(otpCode);
    return result.user;
  } catch (error) {
    console.error('Error during OTP confirmation', error);
    throw error;
  }
};

/**
 * Logs the user out of Firebase
 */
export const logoutFirebase = async () => {
  if (isMockFirebase) return;
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Error during sign out', error);
    throw error;
  }
};
