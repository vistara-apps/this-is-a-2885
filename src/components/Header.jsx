import React from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Music, Search, Bell, Settings } from 'lucide-react';

function Header() {
  return (
    <header className="bg-dark-surface border-b border-dark-border px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 gradient-bg rounded-lg flex items-center justify-center">
              <Music className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-xl font-bold gradient-bg bg-clip-text text-transparent">
              RemixFlow
            </h1>
          </div>
        </div>

        <div className="flex-1 max-w-md mx-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search samples, artists, genres..."
              className="w-full bg-dark-bg border border-dark-border rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:border-primary"
            />
          </div>
        </div>

        <div className="flex items-center space-x-4">
          <button className="p-2 hover:bg-dark-bg rounded-lg transition-colors">
            <Bell className="w-5 h-5 text-gray-400" />
          </button>
          <button className="p-2 hover:bg-dark-bg rounded-lg transition-colors">
            <Settings className="w-5 h-5 text-gray-400" />
          </button>
          <ConnectButton />
        </div>
      </div>
    </header>
  );
}

export default Header;