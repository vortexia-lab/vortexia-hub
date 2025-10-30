
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppContextProvider } from './context/AppContext';
import Layout from './components/Layout';
import AuthPage from './pages/AuthPage';
import GiveawayPage from './pages/GiveawayPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/admin/AdminPage';
import ProtectedRoute from './components/ProtectedRoute';
import ToastContainer from './components/Toast';

// New Home Page
import HomePage from './pages/HomePage';

// New Match Pages
import BRMatchesPage from './pages/BRMatchesPage';
import CSMatchesPage from './pages/CSMatchesPage';
import OneVOnePage from './pages/OneVOnePage';
import TournamentsPage from './pages/TournamentsPage';
import MatchesPage from './pages/MatchesPage'; // repurposed as GroupsPage
import LeaderboardPage from './pages/LeaderboardPage';

const App: React.FC = () => {
  return (
    <AppContextProvider>
      <HashRouter>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/auth" element={<AuthPage />} />
            
            {/* New Match Routes */}
            <Route path="/br-matches" element={<BRMatchesPage />} />
            <Route path="/cs-matches" element={<CSMatchesPage />} />
            <Route path="/1v1-matches" element={<OneVOnePage />} />
            <Route path="/tournaments" element={<TournamentsPage />} />
            
            <Route path="/groups" element={<MatchesPage />} />
            <Route path="/giveaway" element={<GiveawayPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute>
                  <AdminPage />
                </ProtectedRoute>
              } 
            />
            {/* Redirects */}
            <Route path="/matches" element={<Navigate to="/br-matches" />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Layout>
        <ToastContainer />
      </HashRouter>
    </AppContextProvider>
  );
};

export default App;