import React from 'react';
import { Home, Library, Scissors, DollarSign, Share2, Folder, TrendingUp, User, Settings } from 'lucide-react';

const menuItems = [
  { id: 'dashboard', icon: Home, label: 'Dashboard' },
  { id: 'samples', icon: Library, label: 'Sample Library' },
  { id: 'editor', icon: Scissors, label: 'Audio Editor' },
  { id: 'monetization', icon: DollarSign, label: 'Monetization' },
];

const secondaryItems = [
  { id: 'projects', icon: Folder, label: 'My Projects' },
  { id: 'analytics', icon: TrendingUp, label: 'Analytics' },
  { id: 'share', icon: Share2, label: 'Share' },
];

const accountItems = [
  { id: 'profile', icon: User, label: 'Profile' },
  { id: 'settings', icon: Settings, label: 'Settings' },
];

function Sidebar({ currentView, setCurrentView }) {
  return (
    <aside className="w-64 bg-dark-surface border-r border-dark-border p-4 overflow-y-auto" style={{ height: 'calc(100vh - 64px)' }}>
      <nav className="space-y-6">
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Main Menu
          </h3>
          <div className="space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    currentView === item.id
                      ? 'bg-primary text-white'
                      : 'text-gray-300 hover:bg-dark-bg hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Tools
          </h3>
          <div className="space-y-1">
            {secondaryItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    currentView === item.id
                      ? 'bg-primary text-white'
                      : 'text-gray-300 hover:bg-dark-bg hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
        
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Account
          </h3>
          <div className="space-y-1">
            {accountItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    currentView === item.id
                      ? 'bg-primary text-white'
                      : 'text-gray-300 hover:bg-dark-bg hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
      
      <div className="mt-auto pt-6 border-t border-dark-border mt-6">
        <div className="bg-dark-bg rounded-lg p-4">
          <h4 className="font-medium text-white mb-2">Pro Features</h4>
          <p className="text-xs text-gray-400 mb-3">
            Upgrade to access premium samples and advanced features.
          </p>
          <button className="w-full bg-primary hover:bg-blue-600 text-white py-2 rounded-lg text-xs transition-colors">
            Upgrade Now
          </button>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;

