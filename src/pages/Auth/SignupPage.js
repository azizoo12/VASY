import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './SignupPage.css';
import logoBk from './Images/logo-bk.png';
import { AnimatePresence, motion } from 'framer-motion';
import { auth, googleProvider } from './firebase';
import { createUserWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import Select from 'react-select';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const BACKEND_URL = "https://vasy-backend-00c64351a50e.herokuapp.com";

export default function SignupPage() {
  const [step, setStep] = useState(1);
  const [countries, setCountries] = useState([]);
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    rePassword: '',
    dob: null,
    country: null,
    newsletter: false,
  });
  const [emailExists, setEmailExists] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [firebaseError, setFirebaseError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleError, setGoogleError] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleSuccess, setGoogleSuccess] = useState(false);
  const [missingData, setMissingData] = useState(false);
  const [additionalForm, setAdditionalForm] = useState({
    dob: null,
    country: null,
    newsletter: false,
  });
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const loadCountries = async () => {
      try {
        const response = await fetch('/countries.txt');
        const text = await response.text();
        const countriesList = text
          .trim()
          .split('\n')
          .map(line => {
            const [name, code] = line.split(',');
            return { value: code, label: name };
          });
        setCountries(countriesList);
      } catch (error) {
        console.error('Error loading countries:', error);
        // Fallback to a few countries if file loading fails
        setCountries([
          { value: 'FR', label: 'France' },
          { value: 'US', label: 'United States' },
          { value: 'CA', label: 'Canada' },
          { value: 'GB', label: 'United Kingdom' },
          { value: 'DE', label: 'Germany' },
          { value: 'ES', label: 'Spain' },
          { value: 'IT', label: 'Italy' }
        ]);
      }
    };

    loadCountries();
  }, []);

  // Redirect logic
  useEffect(() => {
    if (showSuccessModal) {
      const timer = setTimeout(() => {
        window.location.href = '/dashboard';
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [showSuccessModal]);

  const getErrorMessage = (error) => {
    switch (error.code) {
      case 'auth/user-not-found':
        return 'Aucun compte trouvé avec cet email';
      case 'auth/wrong-password':
        return 'Mot de passe incorrect';
      case 'auth/invalid-email':
        return 'Email invalide';
      case 'auth/weak-password':
        return 'Le mot de passe doit contenir au moins 6 caractères';
      case 'auth/email-already-in-use':
        return 'Cet email est déjà utilisé';
      case 'auth/popup-closed-by-user':
        return 'Connexion annulée';
      case 'auth/popup-blocked':
        return 'Popup bloqué par le navigateur';
      case 'auth/cancelled-popup-request':
        return 'Connexion annulée';
      default:
        return 'Une erreur est survenue. Veuillez réessayer.';
    }
  };

  // Placeholder for email check (simulate async check)
  const checkEmail = (e) => {
    e.preventDefault();
    // Simulate: if email contains 'used', treat as registered
    if (form.email.includes('used')) {
      setEmailExists(true);
    } else {
      setEmailExists(false);
      setStep(2);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(f => ({
      ...f,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setFirebaseError('');
    setSuccess(false);
    if (form.password !== form.rePassword) {
      setPasswordError('Passwords do not match');
      return;
    }
    setPasswordError('');
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, form.email, form.password);
      await createBackendUserIfNeeded(userCredential.user);
      setSuccess(true);
      setShowSuccessModal(true);
    } catch (err) {
      setFirebaseError(getErrorMessage(err));
    }
    setLoading(false);
  };

  const handleGoogleSignIn = async () => {
    setGoogleError('');
    setGoogleLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Check if this is a new user or existing user
      const isNewUser = result._tokenResponse?.isNewUser;
      
      if (isNewUser) {
        // New user - check if we have complete user data
        const hasCompleteData = user.displayName && user.email;
        
        if (hasCompleteData) {
          setGoogleSuccess(true);
          setShowSuccessModal(true);
          // You can save additional user data to Firestore here
        } else {
          setMissingData(true);
        }
      } else {
        // Existing user - show success message for sign in
        setGoogleSuccess(true);
        setShowSuccessModal(true);
        // You can redirect to dashboard or show welcome back message
      }
    } catch (error) {
      if (error.code === 'auth/account-exists-with-different-credential') {
        setGoogleError('Un compte existe déjà avec cet email. Veuillez vous connecter avec votre mot de passe.');
      } else {
        setGoogleError(getErrorMessage(error));
      }
    }
    setGoogleLoading(false);
  };

  const handleAdditionalDataSubmit = (e) => {
    e.preventDefault();
    // Here you can save the additional data to Firestore
    setGoogleSuccess(true);
    setMissingData(false);
    setShowSuccessModal(true);
  };

  const createBackendUserIfNeeded = async (user) => {
    try {
      const idToken = await user.getIdToken();
      const res = await fetch(`${BACKEND_URL}/api/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          id: user.uid,
          email: user.email,
          username: user.displayName || user.email,
          // Add more fields if needed
        }),
      });
      // If user already exists, backend should return 409 or similar, handle gracefully
      if (!res.ok && res.status !== 409) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to create user profile');
      }
    } catch (err) {
      // Optionally log or show error, but don't block signup flow
      console.error('User profile creation error:', err.message);
    }
  };

  return (
    <div className="signup-container">
      <img src={logoBk} alt="Vasy Logo" className="auth-logo-img" />
      <div className="signup-steps">{step} / 2</div>
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <form className="signup-form" onSubmit={checkEmail}>
              <input
                type="text"
                name="firstName"
                placeholder="First Name"
                value={form.firstName}
                onChange={handleChange}
                className="signup-input"
                required
              />
              <input
                type="text"
                name="lastName"
                placeholder="Last Name"
                value={form.lastName}
                onChange={handleChange}
                className="signup-input"
                required
              />
              <input
                type="email"
                name="email"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                className="signup-input"
                required
              />
              {emailExists && (
                <div className="signup-error">
                  Email already registered. <a href="#">Restore password?</a>
                </div>
              )}
              <button type="submit" className="signup-btn">Continue</button>
            </form>
            <div className="auth-divider">
              <span>OU</span>
            </div>
            <button className="auth-google-btn" onClick={handleGoogleSignIn} disabled={googleLoading}>
              <span className="auth-google-icon">G</span>
              {googleLoading ? 'Connexion...' : 'Continuer avec Google'}
            </button>
            {googleError && <div className="signup-error">{googleError}</div>}
            {googleSuccess && (
              <div className="signup-success">
                <div className="signup-success-icon">✓</div>
                <div className="signup-success-title">
                  {missingData ? 'Compte créé avec succès !' : 'Connexion réussie !'}
                </div>
                <div className="signup-success-message">
                  {missingData 
                    ? 'Votre compte Google a été créé avec succès.'
                    : 'Bienvenue ! Vous êtes maintenant connecté.'
                  }
                </div>
              </div>
            )}
            <button className="signup-back-btn" onClick={() => navigate('/')}>
              Déjà inscrit ? Se connecter
            </button>
          </motion.div>
        )}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <form className="signup-form" onSubmit={handleSignup}>
              <input
                type="password"
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={handleChange}
                className="signup-input"
                required
              />
              <input
                type="password"
                name="rePassword"
                placeholder="Re-enter Password"
                value={form.rePassword}
                onChange={handleChange}
                className="signup-input"
                required
              />
              {passwordError && (
                <div className="signup-error">{passwordError}</div>
              )}
              <div className="date-picker-container">
                <DatePicker
                  selected={form.dob}
                  onChange={(date) => setForm(f => ({ ...f, dob: date }))}
                  placeholderText="Date of Birth"
                  className="signup-input"
                  dateFormat="dd/MM/yyyy"
                  showYearDropdown
                  scrollableYearDropdown
                  yearDropdownItemNumber={100}
                  maxDate={new Date()}
                  isClearable
                />
              </div>
              <Select
                value={form.country}
                onChange={(option) => setForm(f => ({ ...f, country: option }))}
                options={countries}
                placeholder="Select Country"
                className="country-select"
                classNamePrefix="select"
                isSearchable
                isClearable
              />
              <label className="signup-checkbox">
                <input
                  type="checkbox"
                  name="newsletter"
                  checked={form.newsletter}
                  onChange={handleChange}
                />
                Subscribe to Vasy News Letter
              </label>
              <button type="submit" className="signup-btn" disabled={loading}>
                {loading ? 'Signing Up...' : 'Sign Up'}
              </button>
              {firebaseError && <div className="signup-error">{firebaseError}</div>}
              {success && <div className="signup-success">Account created successfully!</div>}
            </form>
            <button className="signup-back-btn" onClick={() => navigate('/')}>
              Déjà inscrit ? Se connecter
            </button>
            <button className="signup-back-btn" onClick={() => setStep(1)}>
              Go Back
            </button>
          </motion.div>
        )}
        {missingData && (
          <motion.div
            key="missingData"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="signup-title">Complétez votre profil</div>
            <div className="signup-subtitle">
              Veuillez fournir quelques informations supplémentaires
            </div>
            <form className="signup-form" onSubmit={handleAdditionalDataSubmit}>
              <div className="date-picker-container">
                <DatePicker
                  selected={additionalForm.dob}
                  onChange={(date) => setAdditionalForm(f => ({ ...f, dob: date }))}
                  placeholderText="Date of Birth"
                  className="signup-input"
                  dateFormat="dd/MM/yyyy"
                  showYearDropdown
                  scrollableYearDropdown
                  yearDropdownItemNumber={100}
                  maxDate={new Date()}
                  isClearable
                />
              </div>
              <Select
                value={additionalForm.country}
                onChange={(option) => setAdditionalForm(f => ({ ...f, country: option }))}
                options={countries}
                placeholder="Select Country"
                className="country-select"
                classNamePrefix="select"
                isSearchable
                isClearable
              />
              <label className="signup-checkbox">
                <input
                  type="checkbox"
                  checked={additionalForm.newsletter}
                  onChange={(e) => setAdditionalForm(f => ({ ...f, newsletter: e.target.checked }))}
                />
                Subscribe to Vasy News Letter
              </label>
              <button type="submit" className="signup-btn">
                Terminer l'inscription
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      {showSuccessModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="signup-success-icon">✓</div>
            <div className="signup-success-title">Compte créé avec succès !</div>
            <div className="signup-success-message">Vous allez être redirigé vers votre espace.</div>
            <button className="signup-btn" onClick={() => (window.location.href = '/dashboard')}>Continuer</button>
          </div>
        </div>
      )}
    </div>
  );
} 