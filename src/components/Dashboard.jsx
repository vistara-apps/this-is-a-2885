import React, { useState, useEffect } from 'react';
import { Play, TrendingUp, Users, Music, Plus, Clock, Calendar } from 'lucide-react';
import WaveformVisualization from './WaveformVisualization';
import ProjectList from './ProjectList';
import ProjectForm from './ProjectForm';
import { useProjects } from '../hooks/useProjects';
import { useAuth } from '../context/AuthContext';

function Dashboard() {
  const [showProjectForm, setShowProjectForm] = useState(false);
  const { projects, currentProject, loading } = useProjects();
  const { user } = useAuth();
  
  // Stats data
  const stats = [
    { label: 'Total Projects', value: projects?.length || '0', icon: Music, color: 'text-primary' },
    { label: 'Total Plays', value: '1.2K', icon: Play, color: 'text-accent' },
    { label: 'Followers', value: '156', icon: Users, color: 'text-purple-400' },
    { label: 'Revenue', value: '$89', icon: TrendingUp, color: 'text-green-400' },
  ];
  
  // Get recent projects
  const recentProjects = projects
    ?.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 3) || [];
  
  // Format date
  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);
    
    if (diffDay > 0) {
      return `${diffDay} day${diffDay > 1 ? 's' : ''} ago`;
    } else if (diffHour > 0) {
      return `${diffHour} hour${diffHour > 1 ? 's' : ''} ago`;
    } else if (diffMin > 0) {
      return `${diffMin} minute${diffMin > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Welcome back, {user?.username || 'Creator'}</h1>
          <p className="text-gray-400 mt-1">Let's create something amazing today</p>
        </div>
        <button 
          onClick={() => setShowProjectForm(true)}
          className="bg-primary hover:bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="w-5 h-5" />
          <span>New Project</span>
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="gradient-card rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-400 text-sm">{stat.label}</p>
                  <p className="text-2xl font-bold text-white mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg bg-opacity-20 ${stat.color}`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Current Project or Waveform Visualization */}
        <div className="lg:col-span-2 gradient-card rounded-lg p-6">
          {currentProject ? (
            <div>
              <h3 className="text-lg font-semibold text-white mb-4">Current Project: {currentProject.projectName}</h3>
              <div className="mb-4">
                {currentProject.coverArt ? (
                  <img 
                    src={currentProject.coverArt} 
                    alt={currentProject.projectName}
                    className="w-full h-40 object-cover rounded-lg mb-4"
                  />
                ) : (
                  <div className="w-full h-40 bg-dark-bg rounded-lg mb-4 flex items-center justify-center">
                    <Music className="w-12 h-12 text-gray-600" />
                  </div>
                )}
                <p className="text-gray-300 mb-4">{currentProject.description || 'No description provided.'}</p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center text-gray-400">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>BPM: {currentProject.bpm}</span>
                  </div>
                  {currentProject.key && (
                    <div className="flex items-center text-gray-400">
                      <Music className="w-4 h-4 mr-2" />
                      <span>Key: {currentProject.key}</span>
                    </div>
                  )}
                  <div className="flex items-center text-gray-400">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>Created: {new Date(currentProject.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center text-gray-400">
                    <Calendar className="w-4 h-4 mr-2" />
                    <span>Updated: {new Date(currentProject.updatedAt).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <div className="flex space-x-3">
                <button className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                  Continue Editing
                </button>
                <button className="bg-dark-bg hover:bg-dark-border text-white px-4 py-2 rounded-lg text-sm transition-colors">
                  Export Project
                </button>
              </div>
            </div>
          ) : (
            <>
              <h3 className="text-lg font-semibold text-white mb-4">Audio Analysis</h3>
              <WaveformVisualization />
            </>
          )}
        </div>

        {/* Recent Projects */}
        <div className="gradient-card rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Recent Projects</h3>
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <div className="animate-pulse text-gray-400">Loading projects...</div>
            </div>
          ) : recentProjects.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-40 text-center">
              <div className="text-gray-400 mb-4">You don't have any projects yet</div>
              <button 
                onClick={() => setShowProjectForm(true)}
                className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition-colors"
              >
                Create Your First Project
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {recentProjects.map((project) => (
                <div key={project.projectId} className="flex items-center space-x-3 p-3 bg-dark-bg rounded-lg">
                  <div className="w-10 h-10 bg-primary bg-opacity-20 rounded-lg flex items-center justify-center">
                    <Music className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-white">{project.projectName}</p>
                    <div className="flex items-center space-x-2 text-xs text-gray-400">
                      <Clock className="w-3 h-3" />
                      <span>{project.bpm} BPM</span>
                      <span>•</span>
                      <span>{formatTimeAgo(project.updatedAt)}</span>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    project.isPublic 
                      ? 'bg-green-500 bg-opacity-20 text-green-400'
                      : 'bg-yellow-500 bg-opacity-20 text-yellow-400'
                  }`}>
                    {project.isPublic ? 'Public' : 'Private'}
                  </span>
                </div>
              ))}
              <div className="pt-2">
                <button 
                  onClick={() => setShowProjectForm(true)}
                  className="w-full bg-dark-bg hover:bg-dark-border text-white py-2 rounded-lg text-sm transition-colors"
                >
                  View All Projects
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Project List */}
      <ProjectList />
      
      {/* Project Form Modal */}
      {showProjectForm && (
        <ProjectForm
          isOpen={showProjectForm}
          onClose={() => setShowProjectForm(false)}
          project={null} // Pass project for editing
        />
      )}
    </div>
  );
}

export default Dashboard;

