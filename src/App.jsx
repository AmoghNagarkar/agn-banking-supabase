import React, { useState, useEffect, useCallback, useMemo } from 'react';
// import { createClient } from '@supabase/supabase-js'; // We are not using this

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

// --- Utility Functions ---
const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
};

const showNotification = (message, type = 'success') => {
  const notificationContainer = document.getElementById('notification-container');
  if (!notificationContainer) return;
  const notification = document.createElement('div');
  notification.className = `custom-notification ${type}`;
  notification.textContent = message;
  notificationContainer.appendChild(notification);
  
  setTimeout(() => {
    notification.classList.add('fade-out');
    notification.addEventListener('transitionend', () => notification.remove());
  }, 3000);
};


// --- 1. THE LOGIN COMPONENT ---
function Login({ onNavigate, onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    try {
      const response = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { 'apikey': SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email, password: password })
      });
      const data = await response.json();
      setLoading(false);
      if (!response.ok) throw new Error(data.error_description || 'Login failed');
      onLoginSuccess(data); 
    } catch (error) {
      setLoading(false);
      setMessage('Error: ' + error.message);
      showNotification('Error: ' + error.message, 'error');
    }
  };

  return (
    <div className="card login-card">
      <h2 className="card-title">AGN Banking Login</h2>
      <p className="card-subtitle">Securely access your account.</p>
      <form onSubmit={handleLogin}>
        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <input id="email" type="email" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="input-field" disabled={loading} />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} required className="input-field" disabled={loading} />
        </div>
        {message && <p className="error-message">{message}</p>}
        <button type="submit" className="button primary-button" disabled={loading}>
          {loading ? 'Signing In...' : 'Sign In'}
        </button>
      </form>
      <p className="switch-text">
        New to AGN Banking?{' '}
        <span onClick={() => onNavigate('signup')} className="link-text">
          Open a new account
        </span>
      </p>
    </div>
  );
}

// --- 2. THE SIGNUP COMPONENT ---
function SignUp({ onNavigate }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [secretCode, setSecretCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);

  const handleSignUp = async (e) => {
    e.preventDefault();
    setMessage('');
    setIsError(false);

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      setIsError(true);
      return;
    }
    if (password.length < 6) {
      setMessage("Password must be at least 6 characters long.");
      setIsError(true);
      return;
    }
    
    setLoading(true);
    try {
      const response = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
        method: 'POST',
        headers: { 'apikey': SUPABASE_ANON_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email, 
          password: password,
          data: { name: name, mobile_number: mobile, secret_code: secretCode || null }
        })
      });
      const data = await response.json();
      setLoading(false);
      
      if (!response.ok) {
        let detailedError = data.msg || data.error_description || data.message || data.error || 'Sign up failed. (No details)';
        if (detailedError.includes("Database error saving new user")) {
            detailedError = "A database error occurred. (Did the SQL trigger run correctly?)";
        }
        throw new Error(detailedError);
      }
      setMessage('Sign up successful! Please check your email to confirm.');
      setIsError(false);
      showNotification('Sign up successful! Please check your email to confirm.', 'success');
    } catch (error) {
      setLoading(false);
      setMessage('Error: ' + error.message);
      setIsError(true);
      showNotification('Error: ' + error.message, 'error');
    }
  };

  return (
    <div className="card signup-card">
      <h2 className="card-title">Create Account</h2>
      <p className="card-subtitle">Complete all fields to get started.</p>
      <form onSubmit={handleSignUp}>
        <div className="form-group">
          <label htmlFor="name">Full Name</label>
          <input id="name" type="text" placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} required className="input-field" disabled={loading} />
        </div>
        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <input id="email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required className="input-field" disabled={loading} />
        </div>
        <div className="form-group">
          <label htmlFor="mobile">Mobile Number</label>
          <input id="mobile" type="tel" placeholder="9876543210" value={mobile} onChange={(e) => setMobile(e.target.value)} required className="input-field" maxLength="10" disabled={loading} />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password (Min 6 chars)</label>
          <input id="password" type="password" placeholder="Create a strong password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength="6" className="input-field" disabled={loading} />
        </div>
        <div className="form-group">
          <label htmlFor="confirmPassword">Confirm Password</label>
          <input id="confirmPassword" type="password" placeholder="Re-enter password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="input-field" disabled={loading} />
        </div>
        <div className="form-group">
          <label htmlFor="secret">Admin Secret Code (Optional)</label>
          <input id="secret" type="text" placeholder="Enter if you are an admin" value={secretCode} onChange={(e) => setSecretCode(e.target.value)} className="input-field" disabled={loading} />
        </div>
        {message && (<p className={isError ? 'error-message' : 'success-message'}>{message}</p>)}
        <button type="submit" className="button primary-button" disabled={loading}>
          {loading ? 'Processing...' : 'Create Account'}
        </button>
      </form>
      <p className="switch-text">
        Already registered?{' '}
        <span onClick={() => onNavigate('login')} className="link-text">
          Sign in now
        </span>
      </p>
    </div>
  );
}

// --- 3. USER DASHBOARD COMPONENT ---

// --- Dashboard Tab: AccountSummary ---
const AccountSummary = ({ profile }) => (
  <div className="tab-content">
    <h3 className="tab-header">Account Overview</h3>
    <div className="balance-box">
      <p className="balance-label">Current Balance</p>
      <p className="balance-amount">{formatCurrency(profile.balance)}</p>
    </div>
    <div className="account-details">
      <p><strong>Account Type:</strong> {profile.role === 'admin' ? 'Admin' : 'User'}</p>
      <p><strong>Account No:</strong> {profile.id.substring(0, 8)}...</p>
      <p><strong>Mobile:</strong> {profile.mobile_number}</p>
      <p><strong>Email:</strong> {profile.email}</p>
    </div>
  </div>
);

// --- Dashboard Tab: TransferFunds (NOW WITH LOGIC) ---
const TransferFunds = ({ profile, sessionToken, onTransferSuccess }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [amount, setAmount] = useState('');
  const [recipientId, setRecipientId] = useState('');

  const handleTransfer = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Client-side validation
    if (parseFloat(amount) > profile.balance) {
      showNotification("Error: Insufficient funds.", "error");
      setIsLoading(false);
      return;
    }
    if (recipientId === profile.id) {
      showNotification("Error: Cannot send money to yourself.", "error");
      setIsLoading(false);
      return;
    }

    try {
      // This is the RPC (Remote Procedure Call)
      const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/execute_secure_transfer`, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${sessionToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          "recipient_id": recipientId, 
          "transfer_amount": parseFloat(amount) 
        })
      });

      const resultText = await response.text();
      setIsLoading(false);

      if (!response.ok || resultText.startsWith('Error:')) {
        throw new Error(resultText.replace(/"/g, '')); // Clean up error string
      }
      
      showNotification(resultText.replace(/"/g, ''), 'success');
      setAmount('');
      setRecipientId('');
      onTransferSuccess(); // Tell the main App to refresh data
      
    } catch (error) {
      setIsLoading(false);
      showNotification(error.message, 'error');
    }
  };

  return (
    <div className="tab-content">
      <h3 className="tab-header">Transfer Funds</h3>
      <form onSubmit={handleTransfer} className="transfer-form">
        <div className="form-group">
            <label>Transfer Amount ({formatCurrency(0).replace('0.00', '')})</label>
            <input 
              type="number" 
              step="0.01"
              placeholder="e.g., 50.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="input-field" 
              disabled={isLoading}
            />
        </div>
        <div className="form-group">
            <label>Recipient Account ID (UUID)</label>
            <input 
              type="text" 
              placeholder="Paste the recipient's full Supabase User ID" 
              value={recipientId}
              onChange={(e) => setRecipientId(e.target.value)}
              required
              className="input-field" 
              disabled={isLoading}
            />
        </div>
        <button type="submit" className="button primary-button" disabled={isLoading}>
          {isLoading ? 'Processing Transfer...' : 'Initiate Transfer'}
        </button>
      </form>
    </div>
  );
};

// --- Dashboard Tab: RecentTransactions ---
const RecentTransactions = ({ transactions }) => (
  <div className="tab-content">
    <h3 className="tab-header">Transaction History</h3>
    <div className="transaction-list">
      {transactions && transactions.length > 0 ? transactions.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).map(tx => (
        <div key={tx.id} className={`transaction-item ${tx.amount > 0 ? 'income' : 'expense'}`}>
          <div className="transaction-details">
            <span className="transaction-desc">{tx.type}</span>
            <span className="transaction-date">{new Date(tx.timestamp).toLocaleString()}</span>
          </div>
          <span className="transaction-amount">
            {formatCurrency(tx.amount)}
          </span>
        </div>
      )) : (
        <p className="no-transactions">No transactions recorded yet.</p>
      )}
    </div>
    <button className="button secondary-button" onClick={() => showNotification('Feature not implemented.', 'error')}>
      Download Statement
    </button>
  </div>
);

// --- Dashboard Tab: ManageCards ---
const ManageCards = ({ profile }) => (
  <div className="tab-content">
    <h3 className="tab-header">Manage Cards</h3>
    <div className="card-display">
      <div className="bank-card">
        <div className="card-chip"></div>
        <p className="card-number">4519 **** **** {profile.id.slice(-4)}</p>
        <div className="card-footer">
          <div className="card-info">
            <p className="card-label">Card Holder</p>
            <p className="card-value">{profile.name}</p>
          </div>
          <div className="card-info">
            <p className="card-label">Expires</p>
            <p className="card-value">06/28</p>
          </div>
        </div>
      </div>
      <button className="button secondary-button card-action-button" onClick={() => showNotification('Card Frozen!', 'success')}>
        Freeze Card
      </button>
      <button className="button secondary-button card-action-button" onClick={() => showNotification('Feature not implemented.', 'error')}>
        Request New Card
      </button>
    </div>
  </div>
);


// --- The Main USER Dashboard Component ---
function UserDashboard({ profile, transactions, onLogout, sessionToken, onTransferSuccess }) {
  const [activeTab, setActiveTab] = useState('summary');

  const renderTab = useCallback(() => {
    switch (activeTab) {
      case 'summary':
        return <AccountSummary profile={profile} />;
      case 'transfer':
        return <TransferFunds 
                  profile={profile} 
                  sessionToken={sessionToken}
                  onTransferSuccess={onTransferSuccess} 
                />;
      case 'transactions':
        return <RecentTransactions transactions={transactions} />;
      case 'cards':
        return <ManageCards profile={profile} />;
      default:
        return <AccountSummary profile={profile} />;
    }
  }, [activeTab, profile, transactions, sessionToken, onTransferSuccess]);

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="logo">AGN Banking</div>
        <h1>Welcome, {profile.name.split(' ')[0]}!</h1>
        <nav className="dashboard-nav">
          <button className="button nav-link" onClick={onLogout}>Logout</button>
        </nav>
      </header>
      <div className="dashboard-content">
        <aside className="sidebar">
          <button className={`sidebar-link ${activeTab === 'summary' ? 'active' : ''}`} onClick={() => setActiveTab('summary')}>
            Account Summary
          </button>
          <button className={`sidebar-link ${activeTab === 'transfer' ? 'active' : ''}`} onClick={() => setActiveTab('transfer')}>
            Transfer Funds
          </button>
          <button className={`sidebar-link ${activeTab === 'transactions' ? 'active' : ''}`} onClick={() => setActiveTab('transactions')}>
            Transaction History
          </button>
          <button className={`sidebar-link ${activeTab === 'cards' ? 'active' : ''}`} onClick={() => setActiveTab('cards')}>
            Manage Cards
          </button>
        </aside>
        <main className="main-panel">
          {renderTab()}
        </main>
      </div>
    </div>
  );
}

// --- 4. NEW ADMIN DASHBOARD COMPONENT ---
function AdminDashboard({ profile, adminData, onLogout }) {
  // adminData contains { profiles: [], transactions: [] }
  const { profiles, transactions } = adminData;

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="logo">AGN (Admin)</div>
        <h1>Admin Control Panel</h1>
        <nav className="dashboard-nav">
          <button className="button nav-link" onClick={onLogout}>Logout</button>
        </nav>
      </header>
      <div className="dashboard-content">
        <aside className="sidebar">
          <button className="sidebar-link active">
            System Overview
          </button>
        </aside>
        <main className="main-panel">
          <div className="tab-content">
            <h3 className="tab-header">All User Profiles</h3>
            <div className="transaction-list"> {/* Re-using transaction-list style for tables */}
              {profiles.map(p => (
                <div key={p.id} className="transaction-item">
                  <div className="transaction-details">
                    <span className="transaction-desc">{p.name} ({p.role})</span>
                    <span className="transaction-date">{p.email} | {p.mobile_number}</span>
                  </div>
                  <span className="transaction-amount">{formatCurrency(p.balance)}</span>
                </div>
              ))}
            </div>

            <h3 className="tab-header" style={{marginTop: '2rem'}}>All System Transactions</h3>
            <div className="transaction-list">
              {transactions.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).map(tx => (
                <div key={tx.id} className={`transaction-item ${tx.amount > 0 ? 'income' : 'expense'}`}>
                  <div className="transaction-details">
                    <span className="transaction-desc">{tx.type}</span>
                    <span className="transaction-date">User ID: {tx.user_id.substring(0, 8)}...</span>
                  </div>
                  <span className="transaction-amount">{formatCurrency(tx.amount)}</span>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}


// --- 5. MAIN APP COMPONENT (CONTROLLER) ---
export default function App() {
  const [session, setSession] = useState(null); // Stores auth session
  const [profile, setProfile] = useState(null); // Stores *current user's* profile
  const [transactions, setTransactions] = useState([]); // Stores *current user's* transactions
  const [adminData, setAdminData] = useState(null); // Stores *all* data if admin
  const [page, setPage] = useState('login'); // 'login' or 'signup'
  const [loading, setLoading] = useState(true); // For initial app load

  useEffect(() => {
    const checkSession = async () => {
      const sessionToken = localStorage.getItem('supabase-session-token');
      const user = localStorage.getItem('supabase-user');

      if (sessionToken && user) {
        const sessionData = { access_token: sessionToken, user: JSON.parse(user) };
        setSession(sessionData);
        // Pass token to fetch data
        getProfileAndData(sessionData.user, sessionData.access_token);
      } else {
        setLoading(false);
      }
    };
    checkSession();
  }, []);

  // Renamed to fetch all necessary data based on role
  const getProfileAndData = async (user, token) => {
    if (!user || !token) return;
    setLoading(true);
    try {
      // 1. Get the current user's profile FIRST
      const profileResponse = await fetch(`${SUPABASE_URL}/rest/v1/profiles?select=*&id=eq.${user.id}`, {
        headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${token}` }
      });
      if (!profileResponse.ok) throw new Error('Could not fetch profile');
      const profileData = await profileResponse.json();
      if (!profileData || profileData.length === 0) throw new Error('Profile not found');
      
      const userProfile = { ...profileData[0], email: user.email };
      setProfile(userProfile);

      // 2. CHECK ROLE
      if (userProfile.role === 'admin') {
        // --- ADMIN PATH ---
        // Fetch ALL profiles and ALL transactions
        const [allProfilesRes, allTransactionsRes] = await Promise.all([
          fetch(`${SUPABASE_URL}/rest/v1/profiles?select=*`, {
            headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${token}` }
          }),
          fetch(`${SUPABASE_URL}/rest/v1/transactions?select=*`, {
            headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${token}` }
          })
        ]);
        if (!allProfilesRes.ok) throw new Error('Could not fetch all profiles');
        if (!allTransactionsRes.ok) throw new Error('Could not fetch all transactions');

        const allProfiles = await allProfilesRes.json();
        const allTransactions = await allTransactionsRes.json();
        
        setAdminData({ profiles: allProfiles, transactions: allTransactions });
        
      } else {
        // --- REGULAR USER PATH ---
        // Fetch only *their* transactions
        const transactionsResponse = await fetch(`${SUPABASE_URL}/rest/v1/transactions?select=*&user_id=eq.${user.id}`, {
           headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${token}` }
        });
        if (!transactionsResponse.ok) throw new Error('Could not fetch transactions');
        const transactionsData = await transactionsResponse.json();
        setTransactions(transactionsData || []);
      }
      
    } catch (error) {
      showNotification('Error fetching data: ' + error.message, 'error');
      handleLogout(); // Log out if data fetching fails
    } finally {
      setLoading(false);
    }
  };

  // Called after a successful transfer to refresh data
  const refreshData = () => {
    if (session) {
      getProfileAndData(session.user, session.access_token);
    }
  };

  const handleLoginSuccess = (sessionData) => {
    localStorage.setItem('supabase-session-token', sessionData.access_token);
    localStorage.setItem('supabase-user', JSON.stringify(sessionData.user));
    setSession(sessionData);
    getProfileAndData(sessionData.user, sessionData.access_token);
  };
  
  const handleLogout = async () => {
    const token = localStorage.getItem('supabase-session-token');
    setLoading(true);
    try {
      const response = await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: 'POST',
        headers: { 'apikey': SUPABASE_ANON_KEY, 'Authorization': `Bearer ${token}` }
      });
      if (!response.ok) console.warn("Logout API call failed, but logging out locally anyway.");
      showNotification('Logged out successfully.');
    } catch (error) {
      showNotification('Error logging out: ' + error.message, 'error');
    } finally {
      localStorage.removeItem('supabase-session-token');
      localStorage.removeItem('supabase-user');
      setSession(null);
      setProfile(null);
      setTransactions([]);
      setAdminData(null); // Clear admin data
      setPage('login');
      setLoading(false);
    }
  };

  const renderPage = () => {
    // 1. If we are loading, show spinner
    if (loading) {
      return <div className="center-container"><h2>Loading...</h2></div>;
    }
    
    // 2. Check for session and profile
    if (session && profile) {
      // 3. If profile is admin, show Admin Dashboard
      if (profile.role === 'admin' && adminData) {
        return <AdminDashboard 
                  profile={profile} 
                  adminData={adminData} 
                  onLogout={handleLogout} 
               />;
      }
      // 4. If profile is user, show User Dashboard
      if (profile.role === 'user') {
        return <UserDashboard 
                  profile={profile} 
                  transactions={transactions} 
                  onLogout={handleLogout} 
                  sessionToken={session.access_token}
                  onTransferSuccess={refreshData}
               />;
      }
    }
    
    // 5. If no session, show Login or SignUp
    if (page === 'signup') {
      return <SignUp onNavigate={setPage} />;
    }
    return <Login onNavigate={setPage} onLoginSuccess={handleLoginSuccess} />;
  };

  return (
    <>
      <style>{`
        /* ------------------ GLOBAL STYLES (VANILLA CSS) ------------------ */
        :root {
            --primary-color: #1a73e8; /* Deeper Professional Blue */
            --primary-dark: #0f4a9b;
            --secondary-bg: #f4f6f9; /* Light, modern background */
            --text-color: #202124; /* Darker text */
            --light-text-color: #5f6368; /* Muted text */
            --card-bg: #ffffff;
            --border-color: #dadce0;
            --shadow-color: rgba(0, 0, 0, 0.15);
            --success-color: #34a853;
            --danger-color: #ea4335;
            --warning-color: #fbbc04;
            --font-family: 'Inter', sans-serif;
        }
        
        /* Full Screen Setup */
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }
        
        body, #root {
            font-family: var(--font-family);
            color: var(--text-color);
            background: var(--secondary-bg);
            min-height: 100vh;
            width: 100vw;
            display: flex;
            line-height: 1.6;
            overflow-x: hidden;
        }
        
        #root {
            display: flex;
            flex-direction: column;
            flex-grow: 1;
        }
        
        h1, h2, h3 {
            margin-bottom: 0.5rem;
            font-weight: 700;
        }
        
        .logo {
            font-size: 1.8rem;
            font-weight: 800;
            color: var(--primary-dark);
            letter-spacing: -0.5px;
            text-shadow: 1px 1px 2px rgba(0,0,0,0.05);
        }
        
        /* ------------------ NOTIFICATION CONTAINER ------------------ */
        #notification-container {
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 1000;
        }
        
        .custom-notification {
            color: white;
            padding: 15px 25px;
            border-radius: 8px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
            margin-bottom: 10px;
            opacity: 1;
            transition: opacity 0.5s ease-out, transform 0.5s ease-out;
            transform: translateX(0);
        }
        
        .custom-notification.success {
            background-color: var(--success-color);
        }
        
        .custom-notification.error {
            background-color: var(--danger-color);
        }
        
        .custom-notification.fade-out {
            opacity: 0;
            transform: translateX(100%);
        }
        
        /* ------------------ CARD STYLES (Login/Signup) ------------------ */
        .center-container {
            display: flex;
            justify-content: center;
            align-items: center;
            width: 100%;
            flex-grow: 1; /* Occupy full screen space */
        }
        
        .card {
            background-color: var(--card-bg);
            border-radius: 16px;
            padding: 3rem;
            width: 100%;
            max-width: 450px;
            box-shadow: 0 15px 35px var(--shadow-color);
            border: 1px solid var(--border-color);
            animation: fadeIn 0.5s ease-out;
            margin: 1rem;
        }
        
        .card-title {
            font-size: 2rem;
            color: var(--primary-dark);
            margin-bottom: 0.5rem;
        }
        
        .card-subtitle {
            color: var(--light-text-color);
            margin-bottom: 2.5rem;
            font-size: 1rem;
        }
        
        /* Base message style */
        .message {
             padding: 10px 15px;
             border-radius: 6px;
             margin-bottom: 1.5rem;
             font-weight: 500;
        }
        
        .success-message {
             background-color: #e6ffed;
             color: var(--success-color);
             border: 1px solid #c9e9d6;
             padding: 10px 15px;
             border-radius: 6px;
             margin-bottom: 1.5rem;
             font-weight: 500;
        }

        .error-message {
            color: var(--danger-color);
            background-color: #fce8e6;
            padding: 10px;
            border-radius: 6px;
            margin-bottom: 1rem;
            font-size: 0.9rem;
            font-weight: 500;
        }
        
        /* ------------------ FORM STYLES ------------------ */
        .form-group {
            margin-bottom: 1.5rem;
        }
        
        label {
            display: block;
            margin-bottom: 0.5rem;
            font-weight: 600;
            font-size: 0.9rem;
            color: var(--light-text-color);
            text-align: left;
        }
        
        .input-field {
            width: 100%;
            padding: 0.8rem 1rem;
            border: 1px solid var(--border-color);
            border-radius: 8px;
            font-size: 1rem;
            transition: border-color 0.3s, box-shadow 0.3s;
            background-color: #fcfcfc;
            appearance: none;
        }
        
        select.input-field {
            cursor: pointer;
        }
        
        .input-field:focus {
            border-color: var(--primary-color);
            box-shadow: 0 0 0 3px rgba(26, 115, 232, 0.1);
            outline: none;
        }
        
        /* ------------------ BUTTON STYLES ------------------ */
        .button {
            width: 100%;
            padding: 0.9rem 1.5rem;
            border: none;
            border-radius: 8px;
            cursor: pointer;
            font-size: 1rem;
            font-weight: 600;
            transition: background-color 0.3s, transform 0.1s, box-shadow 0.3s;
            text-align: center;
            margin-top: 0.5rem;
        }
        
        .primary-button {
            background: linear-gradient(135deg, var(--primary-color), var(--primary-dark));
            color: white;
            box-shadow: 0 4px 10px rgba(26, 115, 232, 0.3);
            margin-bottom: 1.5rem;
        }
        
        .primary-button:hover {
            background: linear-gradient(135deg, #2c7ef0, #175bb8);
            box-shadow: 0 6px 15px rgba(26, 115, 232, 0.4);
        }
        
        .primary-button:active {
            transform: scale(0.99);
        }
        
        .primary-button:disabled {
            background: #ccc;
            cursor: not-allowed;
            transform: none;
            box-shadow: none;
        }
        
        .secondary-button {
            background-color: var(--card-bg);
            color: var(--primary-color);
            border: 1px solid var(--primary-color);
            box-shadow: none;
        }
        
        .secondary-button:hover {
            background-color: var(--secondary-bg);
        }
        
        .nav-link {
            width: auto;
            padding: 0.6rem 1.2rem;
            margin-top: 0;
            background: var(--primary-dark);
        }
        .nav-link:hover {
            background: var(--danger-color);
        }
        
        /* ------------------ SWITCH TEXT/LINK ------------------ */
        .switch-text {
            text-align: center;
            margin-top: 1rem;
            font-size: 0.9rem;
            color: var(--light-text-color);
        }
        
        .link-text {
            color: var(--primary-color);
            cursor: pointer;
            font-weight: 600;
            text-decoration: none;
        }
        
        .link-text:hover {
            text-decoration: underline;
        }
        
        /* ------------------ DASHBOARD LAYOUT ------------------ */
        .dashboard-container {
            width: 100vw;
            min-height: 100vh;
            background-color: var(--card-bg);
            display: flex;
            flex-direction: column;
            flex-grow: 1;
        }
        
        .dashboard-header {
            padding: 1rem 3rem;
            border-bottom: 1px solid var(--border-color);
            display: flex;
            justify-content: space-between;
            align-items: center;
            background-color: white;
            box-shadow: 0 2px 4px rgba(0,0,0,0.05);
        }
        
        .dashboard-header h1 {
            font-size: 1.5rem;
            color: var(--text-color);
            margin: 0;
            font-weight: 500;
            flex-grow: 1;
            text-align: center;
        }
        
        .dashboard-content {
            display: flex;
            flex-grow: 1;
        }
        
        .sidebar {
            width: 280px;
            min-height: 100%;
            background-color: var(--secondary-bg);
            padding: 2rem 1.5rem;
            display: flex;
            flex-direction: column;
            border-right: 1px solid var(--border-color);
            box-shadow: 2px 0 5px rgba(0,0,0,0.02);
        }
        
        .sidebar-link {
            border: none;
            background: none;
            text-align: left;
            padding: 1.2rem;
            margin-bottom: 0.75rem;
            border-radius: 10px;
            font-size: 1rem;
            font-weight: 500;
            color: var(--light-text-color);
            cursor: pointer;
            transition: background-color 0.2s, color 0.2s;
        }
        
        .sidebar-link:hover {
            background-color: #e3e8f0;
            color: var(--text-color);
        }
        
        .sidebar-link.active {
            background: var(--primary-color);
            color: white;
            font-weight: 600;
            box-shadow: 0 4px 8px rgba(26, 115, 232, 0.3);
        }
        
        .main-panel {
            flex-grow: 1;
            padding: 3rem;
            background-color: #fcfcfc;
        }
        
        /* ------------------ DASHBOARD ELEMENTS ------------------ */
        .tab-content {
            animation: fadeIn 0.4s ease-out;
        }
        
        .tab-header {
            font-size: 2rem;
            margin-bottom: 2rem;
            color: var(--primary-dark);
            font-weight: 600;
        }
        
        .balance-box {
            background: linear-gradient(45deg, var(--primary-dark), var(--primary-color));
            color: white;
            padding: 2.5rem;
            border-radius: 15px;
            margin-bottom: 2rem;
            box-shadow: 0 8px 20px rgba(0, 0, 0, 0.2);
            position: relative;
            overflow: hidden;
        }
        
        .balance-box::before {
            content: '';
            position: absolute;
            top: 0;
            right: 0;
            bottom: 0;
            left: 0;
            background: rgba(255, 255, 255, 0.1);
            opacity: 0.3;
            transform: skewY(-5deg);
            transform-origin: 0 0;
        }
        
        .balance-label {
            font-size: 1rem;
            opacity: 0.9;
            margin-bottom: 0.5rem;
        }
        
        .balance-amount {
            font-size: 3.2rem;
            font-weight: 800;
            letter-spacing: -1px;
        }
        
        .account-details {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 1.5rem;
            margin-top: 2rem;
            padding: 1.5rem;
            border: 1px dashed var(--border-color);
            border-radius: 10px;
        }
        
        .account-details p {
            font-size: 0.95rem;
            margin: 0;
            color: var(--light-text-color);
        }
        
        .account-details strong {
            color: var(--text-color);
        }
        
        /* --- Transactions --- */
        .transaction-list {
            margin-bottom: 2rem;
            border: 1px solid var(--border-color);
            border-radius: 10px;
            overflow: hidden;
            box-shadow: 0 5px 15px rgba(0, 0, 0, 0.05);
        }
        
        .transaction-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 1rem 1.5rem;
            border-bottom: 1px solid var(--border-color);
            background-color: var(--card-bg);
            transition: background-color 0.2s;
        }
        
        .transaction-item:hover {
            background-color: #f9f9f9;
        }
        
        .transaction-item:last-child {
            border-bottom: none;
        }
        
        .transaction-details {
            display: flex;
            flex-direction: column;
        }
        
        .transaction-desc {
            font-weight: 600;
            font-size: 1.05rem;
        }
        
        .transaction-date {
            font-size: 0.85rem;
            color: var(--light-text-color);
        }
        
        .transaction-amount {
            font-weight: 700;
            font-size: 1.2rem;
        }
        
        .income .transaction-amount {
            color: var(--success-color);
        }
        
        .expense .transaction-amount {
            color: var(--danger-color);
        }
        
        .no-transactions {
            padding: 2rem;
            text-align: center;
            color: var(--light-text-color);
        }
        
        /* --- Transfer Form --- */
        .transfer-form {
            max-width: 500px;
            padding: 2rem;
            border: 1px solid var(--border-color);
            border-radius: 10px;
            background-color: var(--secondary-bg);
        }
        
        .transfer-form .primary-button {
            margin-top: 1rem;
        }
        
        /* --- Manage Cards --- */
        .card-display {
            display: flex;
            flex-direction: column;
            gap: 1rem;
            max-width: 450px;
        }
        
        .bank-card {
            width: 100%;
            height: 250px;
            background: linear-gradient(135deg, #303a4b, #1e2632); /* Dark, sleek gradient */
            border-radius: 15px;
            padding: 2rem;
            color: white;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.4);
        }
        
        .card-chip {
            width: 45px;
            height: 35px;
            background-color: #ffcc00;
            border-radius: 6px;
            margin-bottom: 1rem;
            opacity: 0.9;
        }
        
        .card-number {
            font-size: 1.8rem;
            letter-spacing: 3px;
            font-family: monospace;
            font-weight: 500;
            margin-bottom: 1.5rem;
        }
        
        .card-footer {
            display: flex;
            justify-content: space-between;
        }
        
        .card-label {
            font-size: 0.75rem;
            opacity: 0.7;
            margin-bottom: 0.2rem;
        }
        
        .card-value {
            font-size: 1rem;
            font-weight: 600;
        }
        
        .card-action-button {
            width: 100%;
            margin-top: 0;
        }
        
        /* ------------------ MEDIA QUERIES (Responsiveness) ------------------ */
        @media (max-width: 900px) {
            .dashboard-header {
                padding: 1rem 1.5rem;
            }
            .dashboard-header h1 {
                font-size: 1.2rem;
                text-align: left;
            }
            .logo {
                display: none;
            }
            .dashboard-content {
                flex-direction: column;
            }
            .sidebar {
                width: 100%;
                padding: 1rem;
                flex-direction: row;
                overflow-x: auto;
                border-right: none;
                border-bottom: 1px solid var(--border-color);
                white-space: nowrap;
            }
            .sidebar-link {
                min-width: 120px;
                text-align: center;
                padding: 0.75rem 1rem;
                margin-right: 0.5rem;
                margin-bottom: 0;
                display: inline-block;
            }
            
            .main-panel {
                padding: 1.5rem;
            }
            
            .balance-amount {
                font-size: 2.5rem;
            }
            
            .account-details {
                grid-template-columns: 1fr;
                padding: 1rem;
            }
            
            .card {
                margin: 1rem;
                padding: 2rem;
            }
        }
        
        /* ------------------ KEYFRAME ANIMATIONS ------------------ */
        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      
      <div id="notification-container"></div>
      
      {/* This main div applies the centered class *only* if not logged in */}
      <div className={(session && profile) ? "" : "center-container"}>
        {renderPage()}
      </div>
    </>
  );
}