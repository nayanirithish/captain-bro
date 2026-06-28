import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { isMockSupabase } from '../../supabase/supabaseClient';

export const Login = () => {
  const navigate = useNavigate();
  const { 
    currentUser,
    loginWithPhone, 
    verifyOtp, 
    setupRecaptcha, 
    completeProfile,
    login, // For demo/password fallback
    error: authError 
  } = useAuth();
  
  const [activeTab, setActiveTab] = useState('otp'); // 'otp' or 'email'
  
  // Phone OTP state
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [confirmationResult, setConfirmationResult] = useState(null);
  const [phoneError, setPhoneError] = useState('');
  const [otpError, setOtpError] = useState('');
  
  // Complete Profile State (for new users)
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('customer');

  // Email Password state (fallback)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState('');

  const [localError, setLocalError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    // If the user becomes fully authenticated (not new), redirect them
    if (currentUser && !currentUser.isNew) {
      if (currentUser.role === 'admin') navigate('/admin');
      else if (currentUser.role === 'rider') navigate('/rider');
      else {
        localStorage.setItem('just_logged_in', 'true');
        navigate('/home');
      }
    }
  }, [currentUser, navigate]);

  useEffect(() => {
    // Setup reCAPTCHA when the component mounts
    if (activeTab === 'otp') {
      try {
        setupRecaptcha('recaptcha-container');
      } catch (err) {
        console.error("Recaptcha setup error:", err);
      }
    }
  }, [activeTab, setupRecaptcha]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setPhoneError('');
    setLocalError('');
    setSuccessMsg('');

    // Ensure it's a 10 digit Indian number
    const cleanedPhone = phone.replace(/\D/g, '');
    if (cleanedPhone.length !== 10) {
      setPhoneError('Please enter a valid 10-digit mobile number.');
      return;
    }

    const formattedPhone = '+91' + cleanedPhone;

    setSubmitting(true);
    try {
      const result = await loginWithPhone(formattedPhone, window.recaptchaVerifier);
      setConfirmationResult(result);
      if (isMockSupabase) {
        setSuccessMsg('Mock OTP sent! Use code: 123456');
      } else {
        setSuccessMsg(`OTP sent successfully to ${formattedPhone}`);
      }
    } catch (err) {
      setLocalError(err.message || 'Failed to send OTP.');
      // Reset reCAPTCHA so they can try again
      if (window.recaptchaVerifier) {
        window.recaptchaVerifier.render().then(widgetId => {
          window.grecaptcha.reset(widgetId);
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setOtpError('');
    setLocalError('');

    if (isMockSupabase && otp !== '123456') {
      setOtpError('Invalid OTP. Please enter 123456.');
      return;
    }

    if (!isMockSupabase && otp.length < 6) {
      setOtpError('Please enter a valid 6-digit OTP.');
      return;
    }

    setSubmitting(true);
    try {
      await verifyOtp(confirmationResult, otp);
      // Upon success, the AuthContext listener updates currentUser.
      // If it's a new user, currentUser.isNew will be true and the UI will switch.
    } catch (err) {
      setLocalError(err.message || 'Invalid Verification Code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompleteProfile = async (e) => {
    e.preventDefault();
    setLocalError('');
    setSubmitting(true);
    try {
      await completeProfile(fullName, role);
      // Context will update and the top useEffect will redirect
    } catch (err) {
      setLocalError(err.message || 'Failed to complete profile.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitEmail = async (e) => {
    e.preventDefault();
    setEmailError('');
    setLocalError('');
    setSubmitting(true);
    try {
      await login(email, password);
      // Context will update and redirect
    } catch (err) {
      setLocalError(err.message || 'Failed to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setSubmitting(true);
    setLocalError('');
    try {
      await login(demoEmail, demoPassword);
    } catch (err) {
      setLocalError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // ---------------- RENDER COMPLETE PROFILE FORM ----------------
  if (currentUser && currentUser.isNew) {
    return (
      <div className="flex-1 bg-neutral-light px-6 py-10 flex flex-col justify-center gap-6">
        <div className="text-center">
          <span className="text-3xl">🎉</span>
          <h2 className="text-2xl font-extrabold text-neutral-dark mt-2">Almost Done!</h2>
          <p className="text-xs font-semibold text-neutral-dark opacity-60 mt-1">
            Let's complete your profile
          </p>
        </div>
        <form onSubmit={handleCompleteProfile} className="bg-white p-5 rounded-lg border border-neutral-border flex flex-col gap-4 shadow-sm">
          {localError && (
            <div className="p-3.5 rounded-md bg-red-50 border border-primary/20 text-xs font-semibold text-primary text-center">
              {localError}
            </div>
          )}
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-[10px] font-bold text-neutral-dark opacity-50 uppercase tracking-wider">Mobile Number</label>
            <div className="px-3.5 py-3 border border-neutral-border rounded-lg bg-neutral-light/40 text-xs font-bold text-neutral-dark/50">
              {currentUser.phoneNumber}
            </div>
          </div>
          <Input
            label="Full Name"
            type="text"
            placeholder="e.g. Aravind Reddy"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required={true}
          />
          <div className="flex flex-col gap-1.5 text-left">
            <label className="text-[10px] font-bold text-neutral-dark opacity-50 uppercase tracking-wider">Register As</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="px-3.5 py-3 border border-neutral-border rounded-lg outline-none text-xs font-semibold bg-white text-neutral-dark focus:border-primary focus:ring-1 focus:ring-primary/20 appearance-none cursor-pointer"
            >
              <option value="customer">Customer (Order Food)</option>
              <option value="admin">Admin (Manage Orders)</option>
              <option value="rider">Delivery Rider (Deliver Orders)</option>
            </select>
          </div>
          <Button type="submit" loading={submitting} className="w-full mt-2">
            Complete Registration
          </Button>
        </form>
      </div>
    );
  }

  // ---------------- RENDER NORMAL LOGIN ----------------
  return (
    <div className="flex-1 bg-neutral-light px-6 py-10 flex flex-col justify-center gap-6">
      {/* Title */}
      <div className="text-center">
        <span className="text-3xl">🍗</span>
        <h2 className="text-2xl font-extrabold text-neutral-dark mt-2">
          Welcome to Captain Bro
        </h2>
        <p className="text-xs font-semibold text-neutral-dark opacity-60 mt-1">
          Sign in to access your fresh meats & organic veggies
        </p>
      </div>

      {/* Tab Switcher */}
      <div className="flex border border-neutral-border rounded-lg overflow-hidden bg-white p-1 shadow-2xs">
        <button
          type="button"
          onClick={() => {
            setActiveTab('otp');
            setLocalError('');
          }}
          className={`flex-1 py-2.5 text-xs font-bold rounded-md transition-all ${
            activeTab === 'otp'
              ? 'bg-[#8B0000] text-white shadow-sm font-black'
              : 'text-neutral-dark/65 hover:bg-neutral-light/80'
          }`}
        >
          📱 Mobile OTP
        </button>
        <button
          type="button"
          onClick={() => {
            setActiveTab('email');
            setLocalError('');
          }}
          className={`flex-1 py-2.5 text-xs font-bold rounded-md transition-all ${
            activeTab === 'email'
              ? 'bg-[#8B0000] text-white shadow-sm font-black'
              : 'text-neutral-dark/65 hover:bg-neutral-light/80'
          }`}
        >
          🔑 Password Login
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'otp' ? (
        <form onSubmit={confirmationResult ? handleVerifyOtp : handleSendOtp} className="bg-white p-5 rounded-lg border border-neutral-border flex flex-col gap-4 shadow-sm">
          {localError && (
            <div className="p-3.5 rounded-md bg-red-50 border border-primary/20 text-xs font-semibold text-primary text-center">
              {localError}
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-md bg-green-50 border border-green-600/20 text-[10px] font-bold text-green-700 text-center">
              {successMsg}
            </div>
          )}

          {/* Hidden div for Recaptcha */}
          <div id="recaptcha-container"></div>

          {!confirmationResult ? (
            <div className="flex flex-col gap-1.5 text-left">
              <label className="text-[10px] font-bold text-neutral-dark opacity-50 uppercase tracking-wider">
                Mobile Number
              </label>
              <div className="flex border border-neutral-border rounded-lg overflow-hidden bg-white focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/10 transition-all">
                <div className="px-3 py-3 bg-neutral-light/50 border-r border-neutral-border text-xs font-bold text-neutral-dark flex items-center justify-center">
                  +91
                </div>
                <input
                  type="tel"
                  placeholder="e.g. 9876543210"
                  maxLength="10"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  className="flex-1 px-3 py-3 outline-none text-xs font-semibold bg-transparent text-neutral-dark"
                  required
                />
              </div>
              {phoneError && <p className="text-[10px] text-primary font-bold mt-1">{phoneError}</p>}
            </div>
          ) : (
            <div className="flex flex-col gap-1.5 text-left">
              <label className="text-[10px] font-bold text-neutral-dark opacity-50 uppercase tracking-wider">
                Enter Verification Code (OTP)
              </label>
              <input
                type="text"
                placeholder="Enter 6-digit OTP"
                maxLength="6"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                className="px-3.5 py-3 border border-neutral-border rounded-lg outline-none text-xs font-semibold bg-white text-neutral-dark focus:border-primary focus:ring-1 focus:ring-primary/20"
                required
              />
              {otpError && <p className="text-[10px] text-primary font-bold mt-1">{otpError}</p>}
              <button
                type="button"
                onClick={() => {
                  setConfirmationResult(null);
                  setOtp('');
                  setSuccessMsg('');
                }}
                className="text-[10px] font-bold text-primary hover:underline text-right mt-1.5 self-end"
              >
                Change Number
              </button>
            </div>
          )}

          <Button type="submit" loading={submitting} className="w-full mt-2">
            {confirmationResult ? 'Verify Code' : 'Send OTP'}
          </Button>
          <p className="text-[10px] font-semibold text-neutral-dark/40 text-center mt-1">
            Free SMS powered by Firebase
          </p>
        </form>
      ) : (
        <form onSubmit={handleSubmitEmail} className="bg-white p-5 rounded-lg border border-neutral-border flex flex-col gap-4 shadow-sm">
          {localError && (
            <div className="p-3.5 rounded-md bg-red-50 border border-primary/20 text-xs font-semibold text-primary text-center">
              {localError}
            </div>
          )}

          <Input
            label="Email Address"
            type="email"
            placeholder="e.g. name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={emailError}
            required={true}
          />

          <Input
            label="Password"
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required={true}
          />

          <Button type="submit" loading={submitting} className="w-full mt-2">
            Sign In
          </Button>
        </form>
      )}

      {/* Demo logins */}
      <div className="bg-white p-4 rounded-lg border border-neutral-border flex flex-col gap-2 shadow-xs text-left">
        <h4 className="text-xs font-bold text-neutral-dark opacity-50 uppercase tracking-wider px-1 mb-1">
          Quick Demo Accounts
        </h4>
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => handleDemoLogin('customer@wfoods.com', 'customer123')}
            className="py-2.5 px-2 bg-neutral-light hover:bg-primary/5 border border-neutral-border text-[10px] font-bold rounded-md text-neutral-dark hover:text-primary transition-all text-center"
          >
            👨‍💼 Customer
          </button>
          <button
            onClick={() => handleDemoLogin('admin@wfoods.com', 'admin123')}
            className="py-2.5 px-2 bg-neutral-light hover:bg-primary/5 border border-neutral-border text-[10px] font-bold rounded-md text-neutral-dark hover:text-primary transition-all text-center"
          >
            🛡️ Admin
          </button>
          <button
            onClick={() => handleDemoLogin('rider@wfoods.com', 'rider123')}
            className="py-2.5 px-2 bg-neutral-light hover:bg-primary/5 border border-neutral-border text-[10px] font-bold rounded-md text-neutral-dark hover:text-primary transition-all text-center"
          >
            🛵 Rider
          </button>
        </div>
      </div>

      <p className="text-center text-xs text-neutral-dark opacity-75 mt-1">
        Don't have an account?{' '}
        <Link to="/register" className="font-bold text-primary hover:underline">
          Sign Up
        </Link>
      </p>
    </div>
  );
};
export default Login;
