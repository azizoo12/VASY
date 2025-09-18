import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './ForgotPasswordPage.css';
import logoBk from './Images/logo-bk.png';
import { auth } from './firebase';
import { sendPasswordResetEmail } from 'firebase/auth';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const getErrorMessage = (error) => {
    switch (error.code) {
      case 'auth/user-not-found':
        return 'Aucun compte trouvé avec cet email';
      case 'auth/invalid-email':
        return 'Email invalide';
      case 'auth/too-many-requests':
        return 'Trop de tentatives. Veuillez réessayer plus tard';
      default:
        return 'Une erreur est survenue. Veuillez réessayer.';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, email);
      setSuccess(true);
    } catch (err) {
      setError(getErrorMessage(err));
    }
    setLoading(false);
  };

  return (
    <div className="forgot-container">
      <img src={logoBk} alt="Vasy Logo" className="auth-logo-img" />
      <div className="forgot-title">Mot de passe oublié</div>
      <div className="forgot-subtitle">
        Entrez votre adresse email pour recevoir un lien de réinitialisation
      </div>
      
      {!success ? (
        <form className="forgot-form" onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="forgot-input"
            required
          />
          {error && <div className="forgot-error">{error}</div>}
          <button type="submit" className="forgot-btn" disabled={loading}>
            {loading ? 'Envoi...' : 'Envoyer le lien'}
          </button>
        </form>
      ) : (
        <div className="forgot-success">
          <div className="forgot-success-icon">✓</div>
          <div className="forgot-success-title">Email envoyé !</div>
          <div className="forgot-success-message">
            Vérifiez votre boîte de réception et suivez le lien pour réinitialiser votre mot de passe.
          </div>
        </div>
      )}
      
      <button className="forgot-back-btn" onClick={() => navigate('/')}>
        Retour à la connexion
      </button>
    </div>
  );
} 