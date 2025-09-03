import React, { useState, useEffect } from 'react';
import { User, Mail, Edit, Upload, Save, X, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function UserProfile() {
  const { user, updateProfile, signOut, loading, error } = useAuth();
  
  const [isEditing, setIsEditing] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [bio, setBio] = useState('');
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState('');
  
  // Initialize form with user data
  useEffect(() => {
    if (user) {
      setUsername(user.username || '');
      setEmail(user.email || '');
      setBio(user.bio || '');
      setAvatarPreview(user.avatarUrl || '');
    }
  }, [user]);
  
  // Handle avatar selection
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const profileData = {
      username,
      bio,
      avatarUrl: avatarPreview
    };
    
    const result = await updateProfile(profileData);
    
    if (result.success) {
      setIsEditing(false);
    }
  };
  
  // Handle cancel edit
  const handleCancel = () => {
    setIsEditing(false);
    setUsername(user.username || '');
    setEmail(user.email || '');
    setBio(user.bio || '');
    setAvatarPreview(user.avatarUrl || '');
    setAvatarFile(null);
  };
  
  if (!user) {
    return (
      <div className="flex items-center justify-center h-64 bg-dark-surface rounded-lg">
        <div className="text-gray-400">Please sign in to view your profile</div>
      </div>
    );
  }
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Your Profile</h1>
        {isEditing ? (
          <div className="flex space-x-3">
            <button
              onClick={handleCancel}
              className="bg-dark-bg hover:bg-dark-border text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <X className="w-5 h-5" />
              <span>Cancel</span>
            </button>
            <button
              onClick={handleSubmit}
              className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              disabled={loading}
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>Save Changes</span>
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="flex space-x-3">
            <button
              onClick={() => setIsEditing(true)}
              className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Edit className="w-5 h-5" />
              <span>Edit Profile</span>
            </button>
            <button
              onClick={signOut}
              className="bg-dark-bg hover:bg-dark-border text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <LogOut className="w-5 h-5" />
              <span>Sign Out</span>
            </button>
          </div>
        )}
      </div>
      
      <div className="gradient-card rounded-lg p-6">
        <div className="flex flex-col md:flex-row md:space-x-6">
          <div className="mb-6 md:mb-0">
            <div className="relative w-32 h-32 mx-auto md:mx-0">
              {avatarPreview ? (
                <img
                  src={avatarPreview}
                  alt={username}
                  className="w-full h-full object-cover rounded-full"
                />
              ) : (
                <div className="w-full h-full bg-dark-bg rounded-full flex items-center justify-center">
                  <User className="w-16 h-16 text-gray-600" />
                </div>
              )}
              
              {isEditing && (
                <label className="absolute bottom-0 right-0 p-2 bg-primary rounded-full cursor-pointer hover:bg-blue-600 transition-colors">
                  <Upload className="w-4 h-4 text-white" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>
          
          <div className="flex-1">
            {isEditing ? (
              <form className="space-y-4">
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Username</label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    readOnly
                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-gray-400 focus:outline-none"
                  />
                  <p className="text-xs text-gray-500 mt-1">Email cannot be changed</p>
                </div>
                
                <div>
                  <label className="block text-sm text-gray-400 mb-1">Bio</label>
                  <textarea
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary h-24 resize-none"
                    placeholder="Tell us about yourself..."
                  />
                </div>
                
                {error && (
                  <div className="p-3 bg-red-500 bg-opacity-20 border border-red-500 border-opacity-20 rounded-lg text-red-400 text-sm">
                    {error}
                  </div>
                )}
              </form>
            ) : (
              <div className="space-y-4">
                <div>
                  <h2 className="text-2xl font-bold text-white">{username}</h2>
                  <div className="flex items-center text-gray-400 mt-1">
                    <Mail className="w-4 h-4 mr-2" />
                    <span>{email}</span>
                  </div>
                </div>
                
                <div className="pt-2">
                  <h3 className="text-lg font-semibold text-white mb-2">Bio</h3>
                  <p className="text-gray-300">
                    {bio || 'No bio provided yet.'}
                  </p>
                </div>
                
                <div className="pt-2">
                  <h3 className="text-lg font-semibold text-white mb-2">Account Stats</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-dark-bg rounded-lg p-3">
                      <p className="text-gray-400 text-sm">Projects</p>
                      <p className="text-xl font-bold text-white">24</p>
                    </div>
                    <div className="bg-dark-bg rounded-lg p-3">
                      <p className="text-gray-400 text-sm">Followers</p>
                      <p className="text-xl font-bold text-white">156</p>
                    </div>
                    <div className="bg-dark-bg rounded-lg p-3">
                      <p className="text-gray-400 text-sm">Total Plays</p>
                      <p className="text-xl font-bold text-white">1.2K</p>
                    </div>
                    <div className="bg-dark-bg rounded-lg p-3">
                      <p className="text-gray-400 text-sm">Revenue</p>
                      <p className="text-xl font-bold text-white">$89</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {!isEditing && (
        <div className="gradient-card rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Account Settings</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-dark-bg rounded-lg">
              <div>
                <h4 className="font-medium text-white">Payment Methods</h4>
                <p className="text-sm text-gray-400">Manage your payment methods</p>
              </div>
              <button className="px-4 py-2 bg-dark-surface hover:bg-dark-border text-white rounded-lg text-sm transition-colors">
                Manage
              </button>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-dark-bg rounded-lg">
              <div>
                <h4 className="font-medium text-white">Notification Settings</h4>
                <p className="text-sm text-gray-400">Control how we contact you</p>
              </div>
              <button className="px-4 py-2 bg-dark-surface hover:bg-dark-border text-white rounded-lg text-sm transition-colors">
                Configure
              </button>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-dark-bg rounded-lg">
              <div>
                <h4 className="font-medium text-white">Privacy Settings</h4>
                <p className="text-sm text-gray-400">Manage your privacy preferences</p>
              </div>
              <button className="px-4 py-2 bg-dark-surface hover:bg-dark-border text-white rounded-lg text-sm transition-colors">
                Configure
              </button>
            </div>
            
            <div className="flex items-center justify-between p-4 bg-dark-bg rounded-lg">
              <div>
                <h4 className="font-medium text-white">Change Password</h4>
                <p className="text-sm text-gray-400">Update your password</p>
              </div>
              <button className="px-4 py-2 bg-dark-surface hover:bg-dark-border text-white rounded-lg text-sm transition-colors">
                Change
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserProfile;

