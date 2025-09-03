import React, { useState, useEffect } from 'react';
import { X, Upload, Plus, Minus } from 'lucide-react';
import { useProjects } from '../hooks/useProjects';

function ProjectForm({ isOpen, onClose, project = null }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [bpm, setBpm] = useState(120);
  const [key, setKey] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [coverArt, setCoverArt] = useState(null);
  const [coverArtPreview, setCoverArtPreview] = useState('');
  
  const { createProject, saveProject, loading, error } = useProjects();
  
  // Initialize form with project data if editing
  useEffect(() => {
    if (project) {
      setName(project.projectName || '');
      setDescription(project.description || '');
      setBpm(project.bpm || 120);
      setKey(project.key || '');
      setIsPublic(project.isPublic || false);
      setCoverArtPreview(project.coverArt || '');
    }
  }, [project]);
  
  if (!isOpen) return null;
  
  // Handle cover art selection
  const handleCoverArtChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type.startsWith('image/')) {
      setCoverArt(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverArtPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const projectData = {
      name,
      description,
      bpm: parseInt(bpm),
      key,
      isPublic,
      coverArt: coverArtPreview
    };
    
    let success;
    
    if (project) {
      // Update existing project
      success = await saveProject(project.projectId, projectData);
    } else {
      // Create new project
      const newProject = await createProject(projectData);
      success = !!newProject;
    }
    
    if (success) {
      onClose();
    }
  };
  
  // Available musical keys
  const musicalKeys = [
    'C Major', 'C Minor', 'C# Major', 'C# Minor',
    'D Major', 'D Minor', 'D# Major', 'D# Minor',
    'E Major', 'E Minor',
    'F Major', 'F Minor', 'F# Major', 'F# Minor',
    'G Major', 'G Minor', 'G# Major', 'G# Minor',
    'A Major', 'A Minor', 'A# Major', 'A# Minor',
    'B Major', 'B Minor'
  ];
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-dark-surface rounded-lg max-w-md w-full">
        <div className="flex items-center justify-between p-4 border-b border-dark-border">
          <h3 className="text-xl font-bold text-white">
            {project ? 'Edit Project' : 'Create New Project'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-4">
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Project Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm text-gray-400 mb-1">Description (optional)</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary h-20 resize-none"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">BPM</label>
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={() => setBpm(Math.max(40, parseInt(bpm) - 1))}
                    className="p-2 bg-dark-bg border border-dark-border rounded-l-lg text-gray-400 hover:text-white transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    min="40"
                    max="300"
                    value={bpm}
                    onChange={(e) => setBpm(e.target.value)}
                    className="flex-1 bg-dark-bg border-t border-b border-dark-border px-4 py-2 text-white focus:outline-none text-center"
                  />
                  <button
                    type="button"
                    onClick={() => setBpm(Math.min(300, parseInt(bpm) + 1))}
                    className="p-2 bg-dark-bg border border-dark-border rounded-r-lg text-gray-400 hover:text-white transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
              
              <div>
                <label className="block text-sm text-gray-400 mb-1">Key (optional)</label>
                <select
                  value={key}
                  onChange={(e) => setKey(e.target.value)}
                  className="w-full bg-dark-bg border border-dark-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                >
                  <option value="">Select Key</option>
                  {musicalKeys.map((k) => (
                    <option key={k} value={k}>{k}</option>
                  ))}
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm text-gray-400 mb-1">Cover Art (optional)</label>
              <div className="flex items-center space-x-4">
                <div className="w-24 h-24 bg-dark-bg border border-dark-border rounded-lg overflow-hidden flex items-center justify-center">
                  {coverArtPreview ? (
                    <img
                      src={coverArtPreview}
                      alt="Cover Art Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Upload className="w-8 h-8 text-gray-500" />
                  )}
                </div>
                <div className="flex-1">
                  <label className="flex items-center justify-center space-x-2 bg-dark-bg border border-dark-border rounded-lg px-4 py-3 text-gray-300 cursor-pointer hover:border-primary transition-colors">
                    <Upload className="w-5 h-5" />
                    <span>Select Image</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverArtChange}
                      className="hidden"
                    />
                  </label>
                  <p className="text-xs text-gray-500 mt-1">
                    Recommended size: 500x500px
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center">
              <input
                type="checkbox"
                id="isPublic"
                checked={isPublic}
                onChange={(e) => setIsPublic(e.target.checked)}
                className="mr-2"
              />
              <label htmlFor="isPublic" className="text-sm text-gray-300">
                Make this project public
              </label>
            </div>
            
            {error && (
              <div className="p-3 bg-red-500 bg-opacity-20 border border-red-500 border-opacity-20 rounded-lg text-red-400 text-sm">
                {error}
              </div>
            )}
            
            <div className="flex justify-end space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-dark-bg text-white rounded-lg hover:bg-dark-border transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-primary hover:bg-blue-600 text-white rounded-lg transition-colors"
                disabled={loading}
              >
                {loading ? 'Saving...' : project ? 'Save Changes' : 'Create Project'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProjectForm;

