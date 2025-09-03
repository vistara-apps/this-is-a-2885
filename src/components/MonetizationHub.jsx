import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Users, ExternalLink, CreditCard, Share2, ChevronRight, AlertCircle, Check, X, Wallet, CreditCard as CardIcon } from 'lucide-react';
import { usePaymentContext } from '../hooks/usePaymentContext';
import { useAuth } from '../context/AuthContext';

function MonetizationHub() {
  const [activeTab, setActiveTab] = useState('overview');
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [selectedPlan, setSelectedPlan] = useState(null);
  
  const { createSession, createCryptoSession, createCardSession, processCardPayment, paymentLoading, paymentError, paymentMethods, loadPaymentMethods } = usePaymentContext();
  const { user } = useAuth();
  
  // Load payment methods on component mount
  useEffect(() => {
    if (user) {
      loadPaymentMethods();
    }
  }, [user, loadPaymentMethods]);
  
  // Premium plans
  const premiumPlans = [
    {
      id: 'basic',
      name: 'Basic',
      price: 4.99,
      features: [
        'Access to 100+ premium samples',
        'Export in MP3 format',
        'Basic audio effects',
        'Community support'
      ]
    },
    {
      id: 'pro',
      name: 'Pro',
      price: 9.99,
      features: [
        'Access to 500+ premium samples',
        'Export in MP3 and WAV formats',
        'Advanced audio effects',
        'Priority support',
        'No watermark on exports'
      ]
    },
    {
      id: 'unlimited',
      name: 'Unlimited',
      price: 19.99,
      features: [
        'Access to all premium samples',
        'Export in all formats',
        'All audio effects',
        'Priority support',
        'No watermark on exports',
        'Unlimited storage',
        'Commercial license for all exports'
      ]
    }
  ];
  
  // Revenue streams data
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
  
  // Stats data
  const stats = [
    { label: 'Total Revenue', value: '$234.50', change: '+12%', icon: DollarSign },
    { label: 'Monthly Streams', value: '2.4K', change: '+18%', icon: TrendingUp },
    { label: 'Active Supporters', value: '47', change: '+5%', icon: Users },
  ];
  
  // Handle premium upgrade
  const handlePremiumUpgrade = (plan) => {
    setSelectedPlan(plan);
    setShowPaymentModal(true);
  };
  
  // Handle payment submission
  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setPaymentStatus('processing');
      
      let result;
      
      if (paymentMethod === 'crypto') {
        // Process crypto payment
        result = await createCryptoSession(`$${selectedPlan.price}`);
      } else {
        // Process card payment
        const formData = new FormData(e.target);
        const cardData = {
          cardNumber: formData.get('cardNumber'),
          expiry: formData.get('expiry'),
          cvc: formData.get('cvc'),
          name: formData.get('name')
        };
        
        // Create payment session
        const sessionResult = await createCardSession({
          amount: Math.round(selectedPlan.price * 100), // Convert to cents
          currency: 'usd',
          description: `RemixFlow ${selectedPlan.name} Plan`
        });
        
        if (!sessionResult.success) {
          throw new Error(sessionResult.error || 'Payment session creation failed');
        }
        
        // Process payment with card details
        result = await processCardPayment(cardData, sessionResult.data.id);
      }
      
      if (result.success) {
        setPaymentStatus('success');
        // Update user subscription status
        // This would typically be handled by a webhook on the backend
      } else {
        throw new Error(result.error || 'Payment failed');
      }
    } catch (error) {
      console.error('Payment error:', error);
      setPaymentStatus('error');
    }
  };
  
  // Close payment modal and reset state
  const handleClosePaymentModal = () => {
    setShowPaymentModal(false);
    setPaymentStatus(null);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Monetization Hub</h1>
        <button
          onClick={() => handlePremiumUpgrade(premiumPlans[1])} // Default to Pro plan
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
          {/* Premium Plans */}
          <div className="gradient-card rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Premium Plans</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {premiumPlans.map((plan) => (
                <div key={plan.id} className="bg-dark-bg rounded-lg p-6 border border-dark-border hover:border-primary transition-duration-300">
                  <h4 className="text-xl font-bold text-white mb-2">{plan.name}</h4>
                  <p className="text-3xl font-bold text-primary mb-4">${plan.price}<span className="text-sm text-gray-400">/month</span></p>
                  <ul className="space-y-2 mb-6">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <Check className="w-5 h-5 text-green-400 mr-2 flex-shrink-0" />
                        <span className="text-gray-300 text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => handlePremiumUpgrade(plan)}
                    className="w-full bg-primary hover:bg-blue-600 text-white py-2 rounded-lg transition-colors"
                  >
                    Select Plan
                  </button>
                </div>
              ))}
            </div>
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
            
            <div className="mt-6 p-4 bg-dark-bg rounded-lg">
              <h4 className="font-medium text-white mb-3">Monthly Revenue Trend</h4>
              <div className="h-40 flex items-end justify-between">
                {Array.from({ length: 12 }).map((_, index) => {
                  const height = Math.floor(Math.random() * 80) + 20;
                  return (
                    <div key={index} className="flex flex-col items-center">
                      <div 
                        className="w-6 bg-primary rounded-t"
                        style={{ height: `${height}%` }}
                      ></div>
                      <span className="text-xs text-gray-400 mt-1">
                        {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][index]}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          
          <div className="gradient-card rounded-lg p-6">
            <h3 className="text-lg font-semibold text-white mb-4">Audience Demographics</h3>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-dark-bg rounded-lg p-4">
                <h4 className="font-medium text-white mb-3">Top Locations</h4>
                <div className="space-y-3">
                  {[
                    { country: 'United States', percentage: 42 },
                    { country: 'United Kingdom', percentage: 18 },
                    { country: 'Germany', percentage: 12 },
                    { country: 'Canada', percentage: 8 },
                    { country: 'Japan', percentage: 6 }
                  ].map((location, index) => (
                    <div key={index} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">{location.country}</span>
                        <span className="text-sm text-gray-400">{location.percentage}%</span>
                      </div>
                      <div className="w-full bg-dark-surface rounded-full h-2">
                        <div 
                          className="bg-primary rounded-full h-2" 
                          style={{ width: `${location.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              <div className="bg-dark-bg rounded-lg p-4">
                <h4 className="font-medium text-white mb-3">Age Distribution</h4>
                <div className="space-y-3">
                  {[
                    { age: '18-24', percentage: 28 },
                    { age: '25-34', percentage: 45 },
                    { age: '35-44', percentage: 18 },
                    { age: '45-54', percentage: 7 },
                    { age: '55+', percentage: 2 }
                  ].map((ageGroup, index) => (
                    <div key={index} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-300">{ageGroup.age}</span>
                        <span className="text-sm text-gray-400">{ageGroup.percentage}%</span>
                      </div>
                      <div className="w-full bg-dark-surface rounded-full h-2">
                        <div 
                          className="bg-primary rounded-full h-2" 
                          style={{ width: `${ageGroup.percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Payment Modal */}
      {showPaymentModal && selectedPlan && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-dark-surface rounded-lg p-6 max-w-md w-full">
            {paymentStatus === 'success' ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Check className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Payment Successful!</h3>
                <p className="text-gray-300 mb-6">You now have access to all {selectedPlan.name} features.</p>
                <button
                  onClick={handleClosePaymentModal}
                  className="bg-primary hover:bg-blue-600 text-white px-6 py-3 rounded-lg transition-colors"
                >
                  Start Using Premium Features
                </button>
              </div>
            ) : paymentStatus === 'error' ? (
              <div className="text-center">
                <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertCircle className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Payment Failed</h3>
                <p className="text-gray-300 mb-6">There was an error processing your payment. Please try again.</p>
                <div className="flex space-x-3">
                  <button
                    onClick={() => setPaymentStatus(null)}
                    className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    Try Again
                  </button>
                  <button
                    onClick={handleClosePaymentModal}
                    className="bg-dark-bg hover:bg-dark-border text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : paymentStatus === 'processing' ? (
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <h3 className="text-xl font-bold text-white mb-2">Processing Payment</h3>
                <p className="text-gray-300">Please wait while we process your payment...</p>
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-white">Subscribe to {selectedPlan.name}</h3>
                  <button
                    onClick={handleClosePaymentModal}
                    className="text-gray-400 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                
                <div className="mb-6 p-4 bg-dark-bg rounded-lg">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-300">{selectedPlan.name} Plan</span>
                    <span className="text-white font-semibold">${selectedPlan.price}/month</span>
                  </div>
                  <div className="text-xs text-gray-400">
                    Billed monthly. Cancel anytime.
                  </div>
                </div>
                
                <div className="mb-6">
                  <div className="flex space-x-1 bg-dark-bg rounded-lg p-1 mb-4">
                    <button
                      onClick={() => setPaymentMethod('card')}
                      className={`flex-1 px-4 py-2 rounded-lg flex items-center justify-center space-x-2 transition-colors ${
                        paymentMethod === 'card'
                          ? 'bg-primary text-white'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <CardIcon className="w-4 h-4" />
                      <span>Credit Card</span>
                    </button>
                    <button
                      onClick={() => setPaymentMethod('crypto')}
                      className={`flex-1 px-4 py-2 rounded-lg flex items-center justify-center space-x-2 transition-colors ${
                        paymentMethod === 'crypto'
                          ? 'bg-primary text-white'
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <Wallet className="w-4 h-4" />
                      <span>Crypto</span>
                    </button>
                  </div>
                  
                  {paymentMethod === 'card' ? (
                    <form onSubmit={handlePaymentSubmit}>
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm text-gray-400 mb-1">Card Number</label>
                          <input
                            type="text"
                            name="cardNumber"
                            placeholder="1234 5678 9012 3456"
                            className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                            required
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm text-gray-400 mb-1">Expiry Date</label>
                            <input
                              type="text"
                              name="expiry"
                              placeholder="MM/YY"
                              className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                              required
                            />
                          </div>
                          <div>
                            <label className="block text-sm text-gray-400 mb-1">CVC</label>
                            <input
                              type="text"
                              name="cvc"
                              placeholder="123"
                              className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                              required
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm text-gray-400 mb-1">Name on Card</label>
                          <input
                            type="text"
                            name="name"
                            placeholder="John Doe"
                            className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                            required
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full bg-primary hover:bg-blue-600 text-white py-3 rounded-lg transition-colors"
                          disabled={paymentLoading}
                        >
                          {paymentLoading ? 'Processing...' : `Pay $${selectedPlan.price}`}
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-4">
                      <div className="p-4 bg-dark-bg rounded-lg">
                        <p className="text-gray-300 mb-2">Connect your wallet to pay with cryptocurrency</p>
                        <p className="text-sm text-gray-400">Supported networks: Ethereum, Polygon, Base</p>
                      </div>
                      <button
                        onClick={handlePaymentSubmit}
                        className="w-full bg-primary hover:bg-blue-600 text-white py-3 rounded-lg flex items-center justify-center space-x-2 transition-colors"
                        disabled={paymentLoading}
                      >
                        <Wallet className="w-5 h-5" />
                        <span>{paymentLoading ? 'Connecting...' : 'Connect Wallet'}</span>
                      </button>
                    </div>
                  )}
                  
                  {paymentError && (
                    <div className="mt-4 p-3 bg-red-500 bg-opacity-20 border border-red-500 border-opacity-20 rounded-lg text-red-400 text-sm">
                      {paymentError}
                    </div>
                  )}
                </div>
                
                <div className="text-xs text-gray-400">
                  By subscribing, you agree to our Terms of Service and Privacy Policy. Your subscription will automatically renew each month until canceled.
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default MonetizationHub;

