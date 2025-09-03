import React, { useState } from 'react';
import { DollarSign, TrendingUp, Users, ExternalLink, CreditCard, Share2 } from 'lucide-react';
import { usePaymentContext } from '../hooks/usePaymentContext';

function MonetizationHub() {
  const [paid, setPaid] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const { createSession } = usePaymentContext();

  const handlePremiumUpgrade = async () => {
    try {
      await createSession();
      setPaid(true);
    } catch (error) {
      console.error('Payment failed:', error);
    }
  };

  const stats = [
    { label: 'Total Revenue', value: '$234.50', change: '+12%', icon: DollarSign },
    { label: 'Monthly Streams', value: '2.4K', change: '+18%', icon: TrendingUp },
    { label: 'Active Supporters', value: '47', change: '+5%', icon: Users },
  ];

  const revenueStreams = [
    {
      name: 'Streaming Royalties',
      amount: '$89.20',
      platform: 'Audius',
      status: 'Active',
      description: 'Revenue from remix plays on Audius platform'
    },
    {
      name: 'Direct Support',
      amount: '$145.30',
      platform: 'Buy Me Coffee',
      status: 'Active',
      description: 'Direct fan support and tips'
    },
    {
      name: 'Sample Sales',
      amount: '$0.00',
      platform: 'RemixFlow',
      status: 'Pending Setup',
      description: 'Sell your own samples to other creators'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Monetization Hub</h1>
        <button
          onClick={handlePremiumUpgrade}
          className="bg-primary hover:bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <CreditCard className="w-5 h-5" />
          <span>Upgrade to Premium</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex space-x-1 bg-dark-surface rounded-lg p-1">
        {['overview', 'setup', 'analytics'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 rounded-lg capitalize transition-colors ${
              activeTab === tab
                ? 'bg-primary text-white'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'overview' && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="gradient-card rounded-lg p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-400 text-sm">{stat.label}</p>
                      <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                      <p className="text-sm text-green-400 mt-1">{stat.change}</p>
                    </div>
                    <div className="p-3 bg-primary bg-opacity-20 rounded-lg">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Revenue Streams */}
          <div className="gradient-card rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Revenue Streams</h3>
            <div className="space-y-4">
              {revenueStreams.map((stream, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-dark-bg rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h4 className="font-medium text-white">{stream.name}</h4>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        stream.status === 'Active'
                          ? 'bg-green-500 bg-opacity-20 text-green-400'
                          : 'bg-yellow-500 bg-opacity-20 text-yellow-400'
                      }`}>
                        {stream.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-400 mt-1">{stream.description}</p>
                    <p className="text-xs text-gray-500 mt-1">Platform: {stream.platform}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-semibold text-white">{stream.amount}</p>
                    <button className="text-sm text-primary hover:text-blue-400 transition-colors">
                      Configure
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {activeTab === 'setup' && (
        <div className="space-y-6">
          {/* Premium Features */}
          <div className="gradient-card rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Premium Features</h3>
            {!paid ? (
              <div className="bg-dark-bg rounded-lg p-6 text-center">
                <div className="w-16 h-16 bg-primary bg-opacity-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CreditCard className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">Unlock Premium Features</h3>
                <p className="text-gray-400 mb-4">Access advanced editing tools, higher quality exports, and extended sample library</p>
                <button
                  onClick={handlePremiumUpgrade}
                  className="bg-primary hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors"
                >
                  Pay $0.001 to Unlock
                </button>
              </div>
            ) : (
              <div className="bg-green-500 bg-opacity-10 border border-green-500 border-opacity-20 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-green-400 mb-2">Premium Active!</h3>
                <p className="text-gray-300">You now have access to all premium features including advanced editing tools and high-quality exports.</p>
              </div>
            )}
          </div>

          {/* Platform Connections */}
          <div className="gradient-card rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Platform Connections</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-dark-bg rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-purple-500 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">A</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-white">Audius</h4>
                    <p className="text-sm text-gray-400">Upload remixes directly to Audius</p>
                  </div>
                </div>
                <button className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                  Connect
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-dark-bg rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">SC</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-white">SoundCloud</h4>
                    <p className="text-sm text-gray-400">Share to SoundCloud community</p>
                  </div>
                </div>
                <button className="bg-dark-surface hover:bg-dark-border text-white px-4 py-2 rounded-lg text-sm transition-colors">
                  Coming Soon
                </button>
              </div>

              <div className="flex items-center justify-between p-4 bg-dark-bg rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-yellow-500 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">☕</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-white">Buy Me a Coffee</h4>
                    <p className="text-sm text-gray-400">Enable fan support and tips</p>
                  </div>
                </div>
                <button className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                  Connect
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="gradient-card rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Performance Analytics</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-dark-bg rounded-lg p-4">
                <h4 className="font-medium text-white mb-3">Top Performing Remixes</h4>
                <div className="space-y-3">
                  {['Summer Vibes Remix', 'Underground Beat', 'Chill Lo-Fi Loop'].map((track, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-gray-300">{track}</span>
                      <span className="text-sm text-gray-400">{Math.floor(Math.random() * 500) + 100} plays</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-dark-bg rounded-lg p-4">
                <h4 className="font-medium text-white mb-3">Revenue by Source</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Direct Support</span>
                    <span className="text-green-400">$145.30 (62%)</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Streaming</span>
                    <span className="text-green-400">$89.20 (38%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MonetizationHub;