import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import SampleBrowser from './components/SampleBrowser';
import WaveformEditor from './components/WaveformEditor';
import MonetizationHub from './components/MonetizationHub';
import UserProfile from './components/UserProfile';
import Auth from './components/Auth';
import { ProjectProvider } from './context/ProjectContext';
import { AuthProvider, useAuth } from './context/AuthContext';

// Protected route component
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/auth" replace />;
  }
  
  return children;
}

// Main app layout
function AppLayout() {
  const [currentView, setCurrentView] = useState('dashboard');
  const { user } = useAuth();
  
  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'samples':
        return <SampleBrowser />;
      case 'editor':
        return <WaveformEditor />;
      case 'monetization':
        return <MonetizationHub />;
      case 'profile':
        return <UserProfile />;
      default:
        return <Dashboard />;
    }
  };
  
  return (
    <div className="min-h-screen bg-dark-bg text-white">
      <Header user={user} />
      <div className="flex">
        <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
        <main className="flex-1 p-6 overflow-y-auto" style={{ height: 'calc(100vh - 64px)' }}>
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ProjectProvider>
          <Routes>
            <Route path="/auth" element={<Auth />} />
            <Route path="/*" element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            } />
          </Routes>
        </ProjectProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;

