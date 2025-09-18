import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation, Navigate, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import './Dashboard.css';
import logoBk from './Images/logo-bk.png';
import { getAuth, EmailAuthProvider, updatePassword, reauthenticateWithCredential, sendPasswordResetEmail } from 'firebase/auth';

const BACKEND_URL = "https://vasy-backend-00c64351a50e.herokuapp.com";

function Sidebar() {
  const location = useLocation();
  return (
    <aside className="dashboard-sidebar">
      <div className="dashboard-logo">
        <img src={logoBk} alt="Vasy Logo" />
      </div>
      <nav className="dashboard-nav">
        <Link to="" className={`dashboard-nav-link${location.pathname === '/dashboard' ? ' active' : ''}`}>Home</Link>
        <Link to="property" className={`dashboard-nav-link${location.pathname === '/dashboard/property' ? ' active' : ''}`}>My Property</Link>
        <Link to="analytics" className={`dashboard-nav-link${location.pathname === '/dashboard/analytics' ? ' active' : ''}`}>Analytics</Link>
        <Link to="bookings" className={`dashboard-nav-link${location.pathname === '/dashboard/bookings' ? ' active' : ''}`}>Bookings</Link>
        <Link to="offers" className={`dashboard-nav-link${location.pathname === '/dashboard/offers' ? ' active' : ''}`}>Offers</Link>
        <Link to="settings" className={`dashboard-nav-link${location.pathname === '/dashboard/settings' ? ' active' : ''}`}>Settings</Link>
      </nav>
      <button className="dashboard-logout">Logout</button>
    </aside>
  );
}

function Home() {
  return <motion.h2 initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} transition={{duration:0.4}}>Welcome to your Dashboard!</motion.h2>;
}

function Analytics() {
  return <motion.h2 initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} transition={{duration:0.4}}>Analytics (coming soon)</motion.h2>;
}

function Bookings() {
  return <motion.h2 initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} transition={{duration:0.4}}>Bookings (coming soon)</motion.h2>;
}

function Offers() {
  return <motion.h2 initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} transition={{duration:0.4}}>Offers (coming soon)</motion.h2>;
}

function Settings() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');

  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState('');
  const [resetError, setResetError] = useState('');

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setStatus('');
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user || !user.email) {
        setError('Utilisateur non connecté.');
        return;
      }
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);
      setStatus('Mot de passe changé avec succès !');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message || 'Erreur lors du changement de mot de passe.');
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setResetStatus('');
    setResetError('');
    try {
      const auth = getAuth();
      await sendPasswordResetEmail(auth, resetEmail);
      setResetStatus('Email de réinitialisation envoyé !');
      setResetEmail('');
    } catch (err) {
      setResetError(err.message || 'Erreur lors de l’envoi de l’email.');
    }
  };

  return (
    <div style={{width:'100%',maxWidth:400}}>
      <motion.h2 initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-20}} transition={{duration:0.4}}>Settings</motion.h2>
      <form className="change-password-form" onSubmit={handleChangePassword}>
        <h4>Changer le mot de passe</h4>
        <input
          type="password"
          placeholder="Mot de passe actuel"
          value={currentPassword}
          onChange={e => setCurrentPassword(e.target.value)}
          className="add-property-input"
          required
        />
        <input
          type="password"
          placeholder="Nouveau mot de passe"
          value={newPassword}
          onChange={e => setNewPassword(e.target.value)}
          className="add-property-input"
          required
        />
        <input
          type="password"
          placeholder="Confirmer le nouveau mot de passe"
          value={confirmPassword}
          onChange={e => setConfirmPassword(e.target.value)}
          className="add-property-input"
          required
        />
        {status && <div className="add-property-success">{status}</div>}
        {error && <div className="add-property-error">{error}</div>}
        <button type="submit" className="add-property-btn">Changer le mot de passe</button>
      </form>
      <form className="change-password-form" onSubmit={handleForgotPassword} style={{marginTop:32}}>
        <h4>Mot de passe oublié ?</h4>
        <input
          type="email"
          placeholder="Votre email"
          value={resetEmail}
          onChange={e => setResetEmail(e.target.value)}
          className="add-property-input"
          required
        />
        {resetStatus && <div className="add-property-success">{resetStatus}</div>}
        {resetError && <div className="add-property-error">{resetError}</div>}
        <button type="submit" className="add-property-btn">Envoyer l'email de réinitialisation</button>
      </form>
    </div>
  );
}

function AddProperty() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    name: '',
    description: '',
    category: '',
    price: '',
    address: '',
    city: '',
    country: '',
    cover: null,
    coverPreview: '',
  });
  const [submitStatus, setSubmitStatus] = useState('');
  const [submitError, setSubmitError] = useState('');
  const categories = ['Restaurant', 'Hotel', 'Coffee Shop', 'Bar', 'Other'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm(f => ({ ...f, cover: file, coverPreview: URL.createObjectURL(file) }));
    }
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    setSubmitStatus('');
    setSubmitError('');
    try {
      const auth = getAuth();
      const user = auth.currentUser;
      if (!user) {
        setSubmitError('You must be logged in.');
        return;
      }
      const idToken = await user.getIdToken();
      const creatorId = user.uid;
      // Prepare data (include creatorId)
      const data = {
        title: form.name,
        description: form.description,
        category: form.category,
        basePrice: Number(form.price),
        address: form.address,
        city: form.city,
        country: form.country,
        creatorId,
        // Add more fields as needed
      };
      const response = await fetch(`${BACKEND_URL}/api/activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`,
        },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to create property');
      }
      setSubmitStatus('Property created successfully!');
    } catch (err) {
      setSubmitError(err.message || 'Failed to create property');
    }
  };

  return (
    <div className="add-property-root">
      <div className="add-property-stepper">
        {[1,2,3,4].map(n => (
          <motion.div key={n} className={`step${step >= n ? ' active' : ''}`} layout transition={{type:'spring', stiffness:300, damping:20}}>{n}</motion.div>
        ))}
      </div>
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.form className="add-property-form" key="step1" initial={{opacity:0, x:40}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-40}} transition={{duration:0.4}} onSubmit={e => { e.preventDefault(); nextStep(); }}>
            <h3>Basic Information</h3>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Property Name" required className="add-property-input" />
            <textarea name="description" value={form.description} onChange={handleChange} placeholder="Description" required className="add-property-input" />
            <select name="category" value={form.category} onChange={handleChange} required className="add-property-input">
              <option value="">Select Category</option>
              {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <input name="price" value={form.price} onChange={handleChange} placeholder="Average Price" type="number" min="0" className="add-property-input" />
            <div className="add-property-actions">
              <motion.button whileTap={{scale:0.95}} type="submit" className="add-property-btn">Next</motion.button>
            </div>
          </motion.form>
        )}
        {step === 2 && (
          <motion.form className="add-property-form" key="step2" initial={{opacity:0, x:40}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-40}} transition={{duration:0.4}} onSubmit={e => { e.preventDefault(); nextStep(); }}>
            <h3>Service Location</h3>
            <input name="address" value={form.address} onChange={handleChange} placeholder="Address" required className="add-property-input" />
            <input name="city" value={form.city} onChange={handleChange} placeholder="City" required className="add-property-input" />
            <input name="country" value={form.country} onChange={handleChange} placeholder="Country" required className="add-property-input" />
            <div className="add-property-actions">
              <motion.button whileTap={{scale:0.95}} type="button" className="add-property-btn" onClick={prevStep}>Back</motion.button>
              <motion.button whileTap={{scale:0.95}} type="submit" className="add-property-btn">Next</motion.button>
            </div>
          </motion.form>
        )}
        {step === 3 && (
          <motion.form className="add-property-form" key="step3" initial={{opacity:0, x:40}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-40}} transition={{duration:0.4}} onSubmit={e => { e.preventDefault(); nextStep(); }}>
            <h3>Cover Image</h3>
            <input type="file" accept="image/*" onChange={handleFileChange} className="add-property-input" />
            {form.coverPreview && <motion.img src={form.coverPreview} alt="Preview" className="add-property-preview" initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} transition={{duration:0.3}} />}
            <div className="add-property-actions">
              <motion.button whileTap={{scale:0.95}} type="button" className="add-property-btn" onClick={prevStep}>Back</motion.button>
              <motion.button whileTap={{scale:0.95}} type="submit" className="add-property-btn">Next</motion.button>
            </div>
          </motion.form>
        )}
        {step === 4 && (
          <motion.div className="add-property-review" key="step4" initial={{opacity:0, x:40}} animate={{opacity:1, x:0}} exit={{opacity:0, x:-40}} transition={{duration:0.4}}>
            <h3>Review & Submit</h3>
            <p><strong>Name:</strong> {form.name}</p>
            <p><strong>Description:</strong> {form.description}</p>
            <p><strong>Category:</strong> {form.category}</p>
            <p><strong>Price:</strong> {form.price}</p>
            <p><strong>Address:</strong> {form.address}, {form.city}, {form.country}</p>
            {form.coverPreview && <motion.img src={form.coverPreview} alt="Preview" className="add-property-preview" initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} transition={{duration:0.3}} />}
            {submitStatus && <div className="add-property-success">{submitStatus}</div>}
            {submitError && <div className="add-property-error">{submitError}</div>}
            <div className="add-property-actions">
              <motion.button whileTap={{scale:0.95}} type="button" className="add-property-btn" onClick={prevStep}>Back</motion.button>
              <motion.button whileTap={{scale:0.95}} type="button" className="add-property-btn add-property-submit" onClick={handleSubmit}>Submit</motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MyProperty() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editProperty, setEditProperty] = useState(null);
  const auth = getAuth();
  const user = auth.currentUser;

  // Fetch properties for the logged-in user
  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      setError('');
      try {
        if (!user) {
          setError('Utilisateur non connecté.');
          setLoading(false);
          return;
        }
        const idToken = await user.getIdToken();
        const userId = user.uid;
        const res = await fetch(`${BACKEND_URL}/api/activities?creatorId=${userId}`, {
          headers: { 'Authorization': `Bearer ${idToken}` }
        });
        if (!res.ok) throw new Error('Erreur lors du chargement des propriétés.');
        const data = await res.json();
        setProperties(data.activities || []);
      } catch (err) {
        setError(err.message || 'Erreur lors du chargement des propriétés.');
      }
      setLoading(false);
    };
    fetchProperties();
  }, [user]);

  // Delete property
  const handleDelete = async (id) => {
    setStatus('');
    try {
      const idToken = await user.getIdToken();
      const res = await fetch(`${BACKEND_URL}/api/activities/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${idToken}` }
      });
      if (!res.ok) throw new Error('Erreur lors de la suppression.');
      setProperties(props => props.filter(p => p.id !== id));
      setStatus('Propriété supprimée.');
    } catch (err) {
      setStatus(err.message || 'Erreur lors de la suppression.');
    }
  };

  // Publish/Unpublish property
  const handlePublish = async (id, publish) => {
    setStatus('');
    try {
      const idToken = await user.getIdToken();
      const res = await fetch(`${BACKEND_URL}/api/activities/${id}/publish`, {
        method: 'PATCH',
        headers: { 'Authorization': `Bearer ${idToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: publish ? 'published' : 'draft' })
      });
      if (!res.ok) throw new Error('Erreur lors du changement de statut.');
      setProperties(props => props.map(p => p.id === id ? { ...p, status: publish ? 'published' : 'draft' } : p));
      setStatus(publish ? 'Propriété publiée.' : 'Propriété dépubliée.');
    } catch (err) {
      setStatus(err.message || 'Erreur lors du changement de statut.');
    }
  };

  // Edit property (show form)
  const handleEdit = (property) => {
    setEditProperty(property);
    setShowAddForm(true);
  };

  // Add property (show form)
  const handleAdd = () => {
    setEditProperty(null);
    setShowAddForm(true);
  };

  // After add/edit, refresh list
  const handleFormSuccess = () => {
    setShowAddForm(false);
    setEditProperty(null);
    setStatus('Propriété enregistrée.');
    // Re-fetch properties
    setTimeout(() => window.location.reload(), 1000);
  };

  return (
    <div>
      <h2>My Properties</h2>
      {status && <div className="add-property-success">{status}</div>}
      {error && <div className="add-property-error">{error}</div>}
      <button className="add-property-btn" onClick={handleAdd}>Add Property</button>
      {loading ? <p>Loading...</p> : (
        <div className="property-list">
          {properties.length === 0 && <p>No properties found.</p>}
          {properties.map(property => (
            <div key={property.id} className="property-card">
              <h4>{property.title}</h4>
              <p>{property.description}</p>
              <p>Status: {property.status}</p>
              <div className="property-actions">
                <button onClick={() => handleEdit(property)}>Edit</button>
                <button onClick={() => handleDelete(property.id)}>Delete</button>
                {property.status === 'published' ? (
                  <button onClick={() => handlePublish(property.id, false)}>Unpublish</button>
                ) : (
                  <button onClick={() => handlePublish(property.id, true)}>Publish</button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {showAddForm && (
        <div className="add-property-modal">
          {/* Reuse AddProperty form, pass editProperty as prop if editing */}
          {/* <AddProperty property={editProperty} onSuccess={handleFormSuccess} onClose={() => setShowAddForm(false)} /> */}
          <div>Form coming soon...</div>
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(() => getAuth().currentUser);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
      setUser(firebaseUser);
      setLoading(false);
      if (!firebaseUser) {
        navigate('/');
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  if (loading) return null; // Or a spinner
  if (!user) return null;

  return (
    <div className="dashboard-root">
      <Sidebar />
      <main className="dashboard-main">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/property" element={<MyProperty />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/bookings" element={<Bookings />} />
            <Route path="/offers" element={<Offers />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </AnimatePresence>
      </main>
    </div>
  );
} 