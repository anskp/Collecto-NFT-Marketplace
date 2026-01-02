import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import HomePage from './pages/HomePage';
import MarketplacePage from './pages/MarketplacePage';
import NFTMarketplace from './pages/NFTMarketplace';
import TokenMarketplacePage from './pages/TokenMarketplacePage';
import Portfolio from './pages/Portfolio';
import MintNFT from './pages/MintNFT';
import Wallet from './pages/Wallet';
import Account from './pages/Account';
import ProfilePage from './pages/ProfilePage';
import CreateCollection from './pages/CreateCollection';
import CreateToken from './pages/CreateToken';

// Protected Route component
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }
  
  return isAuthenticated() ? children : <Navigate to="/login" replace />;
};

// Public Route component (redirect to home if already logged in)
const PublicRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }
  
  return isAuthenticated() ? <Navigate to="/home" replace /> : children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Redirect root to login */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            
            {/* Public routes (only accessible when not logged in) */}
            <Route path="/login" element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            } />
            <Route path="/register" element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            } />
            
            {/* Protected routes (only accessible when logged in) */}
            <Route path="/home" element={
              <ProtectedRoute>
                <HomePage />
              </ProtectedRoute>
            } />
            <Route path="/marketplace" element={
              <ProtectedRoute>
                <MarketplacePage />
              </ProtectedRoute>
            } />
            <Route path="/marketplace/nfts" element={
              <ProtectedRoute>
                <NFTMarketplace />
              </ProtectedRoute>
            } />
            <Route path="/marketplace/tokens" element={
              <ProtectedRoute>
                <TokenMarketplacePage />
              </ProtectedRoute>
            } />
            <Route path="/portfolio" element={
              <ProtectedRoute>
                <Portfolio />
              </ProtectedRoute>
            } />
            <Route path="/mint" element={
              <ProtectedRoute>
                <MintNFT />
              </ProtectedRoute>
            } />
            <Route path="/create-collection" element={
              <ProtectedRoute>
                <CreateCollection />
              </ProtectedRoute>
            } />
            <Route path="/create-token" element={
              <ProtectedRoute>
                <CreateToken />
              </ProtectedRoute>
            } />
            <Route path="/wallet" element={
              <ProtectedRoute>
                <Wallet />
              </ProtectedRoute>
            } />
            <Route path="/account" element={
              <ProtectedRoute>
                <Account />
              </ProtectedRoute>
            } />
            <Route path="/profile/:username?" element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            } />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
