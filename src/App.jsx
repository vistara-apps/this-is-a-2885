import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import SampleBrowser from './components/SampleBrowser';
import AudioEditor from './components/AudioEditor';
import MonetizationHub from './components/MonetizationHub';
import ProjectProvider from './context/ProjectContext';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');

  const renderContent = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'samples':
        return <SampleBrowser />;
      case 'editor':
        return <AudioEditor />;
      case 'monetization':
        return <MonetizationHub />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <ProjectProvider>
      <div className="min-h-screen bg-dark-bg text-white">
        <Header />
        <div className="flex">
          <Sidebar currentView={currentView} setCurrentView={setCurrentView} />
          <main className="flex-1 p-6">
            {renderContent()}
          </main>
        </div>
      </div>
    </ProjectProvider>
  );
}

export default App;