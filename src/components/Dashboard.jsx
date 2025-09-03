import React from 'react';
import { Play, TrendingUp, Users, Music, Plus, Clock } from 'lucide-react';
import WaveformVisualization from './WaveformVisualization';

function Dashboard() {
  const stats = [
    { label: 'Total Remixes', value: '24', icon: Music, color: 'text-primary' },
    { label: 'Total Plays', value: '1.2K', icon: Play, color: 'text-accent' },
    { label: 'Followers', value: '156', icon: Users, color: 'text-purple-400' },
    { label: 'Revenue', value: '$89', icon: TrendingUp, color: 'text-green-400' },
  ];

  const recentProjects = [
    { id: 1, name: 'Summer Vibes Remix', duration: '3:24', lastModified: '2 hours ago', status: 'Published' },
    { id: 2, name: 'Underground Beat', duration: '2:45', lastModified: '1 day ago', status: 'Draft' },
    { id: 3, name: 'Chill Lo-Fi Loop', duration: '4:12', lastModified: '3 days ago', status: 'Published' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Welcome back, Creator</h1>
          <p className="text-gray-400 mt-1">Let's create something amazing today</p>
        </div>
        <button className="bg-primary hover:bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-colors">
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
        {/* Waveform Visualization */}
        <div className="lg:col-span-2 gradient-card rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Audio Analysis</h3>
          <WaveformVisualization />
        </div>

        {/* Recent Activity */}
        <div className="gradient-card rounded-lg p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Recent Projects</h3>
          <div className="space-y-3">
            {recentProjects.map((project) => (
              <div key={project.id} className="flex items-center space-x-3 p-3 bg-dark-bg rounded-lg">
                <div className="w-10 h-10 bg-primary bg-opacity-20 rounded-lg flex items-center justify-center">
                  <Music className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">{project.name}</p>
                  <div className="flex items-center space-x-2 text-xs text-gray-400">
                    <Clock className="w-3 h-3" />
                    <span>{project.duration}</span>
                    <span>•</span>
                    <span>{project.lastModified}</span>
                  </div>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  project.status === 'Published' 
                    ? 'bg-green-500 bg-opacity-20 text-green-400'
                    : 'bg-yellow-500 bg-opacity-20 text-yellow-400'
                }`}>
                  {project.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;