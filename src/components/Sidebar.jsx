import React from 'react';
import { Home, Library, Scissors, DollarSign, Share2, Folder, TrendingUp } from 'lucide-react';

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

function Sidebar({ currentView, setCurrentView }) {
  return (
    <aside className="w-64 bg-dark-surface border-r border-dark-border p-4">
      <nav className="space-y-2">
        <div className="pb-4">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Main Menu
          </h3>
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

        <div className="pt-4 border-t border-dark-border">
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
            Tools
          </h3>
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
      </nav>
    </aside>
  );
}

export default Sidebar;