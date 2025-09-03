import React, { useState } from 'react';
import { Music, Calendar, Clock, Edit, Trash2, MoreVertical, Download, Share2 } from 'lucide-react';
import { useProjects } from '../hooks/useProjects';
import ShareModal from './ShareModal';

function ProjectList() {
  const [showShareModal, setShowShareModal] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [showMenu, setShowMenu] = useState(null);
  
  const { projects, loading, error, loadProject, deleteProject } = useProjects();
  
  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  
  // Handle project selection
  const handleSelectProject = (project) => {
    loadProject(project.projectId);
  };
  
  // Handle project deletion
  const handleDeleteProject = async (projectId) => {
    const success = await deleteProject(projectId);
    if (success) {
      setShowDeleteConfirm(null);
    }
  };
  
  // Handle share
  const handleShare = (project) => {
    setSelectedProject(project);
    setShowShareModal(true);
    setShowMenu(null);
  };
  
  // Toggle menu
  const toggleMenu = (projectId) => {
    setShowMenu(showMenu === projectId ? null : projectId);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-white">Your Projects</h2>
        <button className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition-colors">
          New Project
        </button>
      </div>
      
      {loading && (
        <div className="flex items-center justify-center h-40 bg-dark-surface rounded-lg">
          <div className="animate-pulse text-gray-400">Loading projects...</div>
        </div>
      )}
      
      {error && (
        <div className="flex items-center justify-center h-40 bg-dark-surface rounded-lg">
          <div className="text-red-400">Error: {error}</div>
        </div>
      )}
      
      {!loading && !error && projects.length === 0 && (
        <div className="flex flex-col items-center justify-center h-40 bg-dark-surface rounded-lg">
          <div className="text-gray-400 mb-4">You don't have any projects yet</div>
          <button className="bg-primary hover:bg-blue-600 text-white px-4 py-2 rounded-lg text-sm transition-colors">
            Create Your First Project
          </button>
        </div>
      )}
      
      {!loading && !error && projects.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project.projectId}
              className="gradient-card rounded-lg overflow-hidden hover:border-primary transition-colors cursor-pointer"
            >
              <div
                className="h-32 bg-gradient-to-r from-blue-600 to-purple-600 relative"
                onClick={() => handleSelectProject(project)}
              >
                {project.coverArt && (
                  <img
                    src={project.coverArt}
                    alt={project.projectName}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute top-2 right-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleMenu(project.projectId);
                    }}
                    className="p-2 bg-dark-bg bg-opacity-50 rounded-full hover:bg-opacity-70 transition-colors"
                  >
                    <MoreVertical className="w-5 h-5 text-white" />
                  </button>
                  
                  {showMenu === project.projectId && (
                    <div className="absolute right-0 mt-2 w-48 bg-dark-surface rounded-lg shadow-lg overflow-hidden z-10">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelectProject(project);
                        }}
                        className="w-full px-4 py-2 text-left text-white hover:bg-dark-bg transition-colors flex items-center space-x-2"
                      >
                        <Edit className="w-4 h-4" />
                        <span>Edit Project</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleShare(project);
                        }}
                        className="w-full px-4 py-2 text-left text-white hover:bg-dark-bg transition-colors flex items-center space-x-2"
                      >
                        <Share2 className="w-4 h-4" />
                        <span>Share</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          // Handle export
                        }}
                        className="w-full px-4 py-2 text-left text-white hover:bg-dark-bg transition-colors flex items-center space-x-2"
                      >
                        <Download className="w-4 h-4" />
                        <span>Export</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowDeleteConfirm(project.projectId);
                          setShowMenu(null);
                        }}
                        className="w-full px-4 py-2 text-left text-red-400 hover:bg-dark-bg transition-colors flex items-center space-x-2"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
              
              <div className="p-4" onClick={() => handleSelectProject(project)}>
                <h3 className="font-semibold text-white text-lg mb-1">{project.projectName}</h3>
                <div className="flex items-center text-gray-400 text-sm mb-3">
                  <Calendar className="w-4 h-4 mr-1" />
                  <span>Last edited: {formatDate(project.updatedAt)}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center">
                      <Music className="w-3 h-3 mr-1" />
                      <span>{project.tracks?.length || 0} tracks</span>
                    </div>
                    <div className="flex items-center">
                      <Clock className="w-3 h-3 mr-1" />
                      <span>{project.bpm} BPM</span>
                    </div>
                  </div>
                  {project.key && (
                    <div className="px-2 py-1 bg-dark-bg rounded text-xs">
                      {project.key}
                    </div>
                  )}
                </div>
              </div>
              
              {/* Delete Confirmation */}
              {showDeleteConfirm === project.projectId && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                  <div className="bg-dark-surface rounded-lg p-6 max-w-md w-full">
                    <h3 className="text-xl font-bold text-white mb-4">Delete Project?</h3>
                    <p className="text-gray-300 mb-6">
                      Are you sure you want to delete "{project.projectName}"? This action cannot be undone.
                    </p>
                    <div className="flex justify-end space-x-3">
                      <button
                        onClick={() => setShowDeleteConfirm(null)}
                        className="px-4 py-2 bg-dark-bg text-white rounded-lg hover:bg-dark-border transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleDeleteProject(project.projectId)}
                        className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
      
      {/* Share Modal */}
      {showShareModal && selectedProject && (
        <ShareModal
          isOpen={showShareModal}
          onClose={() => setShowShareModal(false)}
          remixData={selectedProject}
        />
      )}
    </div>
  );
}

export default ProjectList;

