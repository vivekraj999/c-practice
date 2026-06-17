/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  auth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  googleProvider,
  signInWithPopup
} from '../lib/firebase';
import { Mail, Lock, X, AlertCircle, Sparkles, HeartPulse, UserPlus, LogIn, ArrowRight, ExternalLink } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: any) => void;
}

export function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errorVisible, setErrorVisible] = useState<string | null>(null);
  const [isAuthNotAllowed, setIsAuthNotAllowed] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleGoogleSignIn = async () => {
    setErrorVisible(null);
    setIsAuthNotAllowed(false);
    setLoading(true);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      onSuccess(credential.user);
      onClose();
    } catch (err: any) {
      console.error("Google sign in failed:", err);
      setErrorVisible(err.message || 'Google sign-in encountered an issue. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorVisible(null);
    setIsAuthNotAllowed(false);

    // Basic validation
    if (!email.trim() || !password.trim()) {
      setErrorVisible('Please fill out all the fields.');
      return;
    }

    if (password.length < 6) {
      setErrorVisible('Password must be at least 6 characters long.');
      return;
    }

    if (isSignUp && password !== confirmPassword) {
      setErrorVisible('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      if (isSignUp) {
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        onSuccess(credential.user);
        onClose();
      } else {
        const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
        onSuccess(credential.user);
        onClose();
      }
    } catch (err: any) {
      console.error(err);
      let localizedMsg = 'Failed to authenticate. Please check your network and parameters.';
      if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        localizedMsg = 'Incorrect email or password. Please try again.';
      } else if (err.code === 'auth/email-already-in-use') {
        localizedMsg = 'This email is already registered. Please log in instead.';
      } else if (err.code === 'auth/weak-password') {
        localizedMsg = 'Password must be stronger.';
      } else if (err.code === 'auth/invalid-email') {
        localizedMsg = 'Please enter a valid email address.';
      } else if (err.code === 'auth/operation-not-allowed') {
        setIsAuthNotAllowed(true);
        localizedMsg = 'Email/Password Authentication is disabled by default in your new Firebase Project.';
      }
      setErrorVisible(localizedMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
      {/* Container */}
      <div 
        id="auth-modal-panel"
        className="w-full max-w-md immersive-card rounded-3xl p-6 relative overflow-hidden animate-fadeIn"
      >
        {/* Top absolute glow bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-500 to-rose-500"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition-all cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Title */}
        <div className="text-center space-y-2 mt-4 mb-5">
          <div className="mx-auto w-12 h-12 bg-brand-500/10 border border-brand-500/30 text-brand-500 rounded-2xl flex items-center justify-center shadow-[0_0_15px_rgba(255,95,31,0.15)]">
            <HeartPulse className="w-6 h-6 animate-pulse" />
          </div>
          <h3 className="text-lg font-black text-white tracking-tight flex items-center justify-center gap-1.5">
            {isSignUp ? 'Create Cloud Account' : 'Secured Patient Access'}
            <Sparkles className="w-4 h-4 text-brand-400 shrink-0" />
          </h3>
          <p className="text-xs text-gray-300">
            {isSignUp 
              ? 'Access clinical translations and sync history across devices securely' 
              : 'Log in to securely save and load your personalized medical explanations'
            }
          </p>
        </div>

        {/* Auth Not Allowed Specific Instruction */}
        {isAuthNotAllowed && (
          <div className="bg-[#1c0e05] border border-brand-500/30 text-gray-200 p-4 rounded-xl space-y-2.5 text-xs mb-4">
            <div className="flex items-start gap-2 text-brand-400 font-bold">
              <AlertCircle className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
              <span>Sign-In Provider Activation Required</span>
            </div>
            <p className="leading-relaxed text-gray-300 text-[11px]">
              To enable Email/Password accounts in your provisioned Firebase environment:
            </p>
            <ol className="list-decimal pl-4 space-y-1 text-gray-300 text-[11px] font-medium">
              <li>
                Click to open your{' '}
                <a 
                  href="https://console.firebase.google.com/project/gen-lang-client-0128300414/authentication/providers" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-brand-400 font-bold hover:underline inline-flex items-center gap-0.5"
                >
                  Firebase Auth Console <ExternalLink className="w-3 h-3 inline" />
                </a>
              </li>
              <li>Click <strong className="text-white">Add new provider</strong> and choose <strong className="text-white">Email/Password</strong>.</li>
              <li>Toggle <strong className="text-white">Enable</strong> and click <strong className="text-white">Save</strong>.</li>
            </ol>
            <div className="text-[10px] text-brand-300 font-bold italic pt-1 border-t border-brand-500/10">
              💡 Hint: Meanwhile, you can log in instantly via 1-Click Google Sign In below!
            </div>
          </div>
        )}

        {/* Error Notification (general) */}
        {errorVisible && !isAuthNotAllowed && (
          <div className="bg-red-950/40 border border-red-500/30 text-red-200 p-3 rounded-xl flex items-start gap-2.5 text-xs mb-4">
            <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
            <p className="font-medium leading-normal">{errorVisible}</p>
          </div>
        )}

        {/* 1-Click Google Sign In (Always configured) */}
        <div className="space-y-3 mb-5">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full bg-white text-gray-900 hover:bg-neutral-100 disabled:opacity-50 py-3 rounded-xl font-extrabold text-xs tracking-wide transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          <div className="flex items-center my-4">
            <div className="flex-grow border-t border-white/10"></div>
            <span className="mx-3 text-[10px] uppercase font-black text-gray-500 tracking-widest">or email login</span>
            <div className="flex-grow border-t border-white/10"></div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute left-3 top-3.5 text-gray-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="yourname@gmail.com"
                className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 text-white font-medium"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
              Secure Password
            </label>
            <div className="relative">
              <span className="absolute left-3 top-3.5 text-gray-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 text-white font-medium"
              />
            </div>
          </div>

          {isSignUp && (
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block">
                Confirm Password
              </label>
              <div className="relative">
                <span className="absolute left-3 top-3.5 text-gray-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-xs focus:outline-none focus:ring-2 focus:ring-brand-500 text-white font-medium"
                />
              </div>
            </div>
          )}

          {/* Action button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-500 hover:bg-brand-600 disabled:opacity-50 text-white py-3 rounded-xl font-bold text-xs tracking-wider transition-all shadow-[0_0_15px_rgba(255,95,31,0.15)] flex items-center justify-center gap-2 mt-2 cursor-pointer"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
            ) : isSignUp ? (
              <>
                Create Cloud Vault
                <UserPlus className="w-4 h-4" />
              </>
            ) : (
              <>
                Unlock Secure Reports
                <LogIn className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Foot toggle */}
        <div className="mt-6 pt-4 border-t border-white/10 text-center">
          <p className="text-[11px] text-gray-300">
            {isSignUp ? 'Already registered with a health vault?' : 'New patient wanting durable security?'}
            <button
              onClick={() => {
                setIsSignUp(!isSignUp);
                setErrorVisible(null);
                setIsAuthNotAllowed(false);
              }}
              className="ml-1.5 font-bold text-brand-500 hover:underline cursor-pointer"
            >
              {isSignUp ? 'Log In Instead' : 'Register Secure Account'}
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
