import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import './AuthPage.css';
import logoBk from './Images/logo-bk.png';
import { auth, googleProvider } from './firebase';
import { signInWithPopup } from 'firebase/auth';

export default function AuthPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [googleError, setGoogleError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const navigate = useNavigate();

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

  const handleGoogleSignIn = async () => {
    setGoogleError('');
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      setShowSuccessModal(true);
    } catch (error) {
      setGoogleError(getErrorMessage(error));
    }
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <img src={logoBk} alt="Vasy Logo" className="auth-logo-img" />
      <form className="auth-form">
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          className="auth-input"
        />
        <div className="auth-password-wrapper">
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Mot de passe"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="auth-input"
          />
          <span
            className="auth-eye"
            onClick={() => setShowPassword(!showPassword)}
            tabIndex={0}
            role="button"
            aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
          >
            {showPassword ? '🙈' : '👁️'}
          </span>
        </div>
        <div className="auth-forgot" onClick={() => navigate('/forgot')}>
          Mot de passe oublié ?
        </div>
        <button type="submit" className="auth-btn">Se connecter</button>
      </form>
      <button className="auth-register-btn" onClick={() => navigate('/signup')}>
        Pas de compte ? S'inscrire
      </button>
      <div className="auth-divider">
        <span>OU</span>
      </div>
      <button className="auth-google-btn" onClick={handleGoogleSignIn} disabled={loading}>
        <span className="auth-google-icon">G</span>
        {loading ? 'Connexion...' : 'Continuer avec Google'}
      </button>
      {googleError && <div className="auth-error">{googleError}</div>}
      {showSuccessModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="signup-success-icon">✓</div>
            <div className="signup-success-title">Connexion réussie !</div>
            <div className="signup-success-message">Vous allez être redirigé vers votre espace.</div>
            <button className="signup-btn" onClick={() => (window.location.href = '/dashboard')}>Continuer</button>
          </div>
        </div>
      )}
    </div>
  );
} 