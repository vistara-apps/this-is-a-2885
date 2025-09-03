import { useState, useEffect, useCallback } from 'react';
import { useSupabase } from './useSupabase';
import { useAuth } from '../context/AuthContext';
import { useProject } from '../context/ProjectContext';

/**
 * Custom hook for project management
 * Provides methods for creating, loading, and saving projects
 */
export function useProjects() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const { user } = useAuth();
  const { state, dispatch } = useProject();
  const { fetchProjects, fetchProjectById, insertData, updateData, deleteData } = useSupabase();
  
  // Load user's projects
  const loadProjects = useCallback(async () => {
    if (!user) return [];
    
    try {
      setLoading(true);
      setError(null);
      
      const projects = await fetchProjects(user.userId);
      
      // Update projects in context
      dispatch({ type: 'SET_PROJECTS', payload: projects });
      
      return projects;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, [user, fetchProjects, dispatch]);
  
  // Load a specific project
  const loadProject = useCallback(async (projectId) => {
    try {
      setLoading(true);
      setError(null);
      
      const project = await fetchProjectById(projectId);
      
      if (!project) {
        throw new Error('Project not found');
      }
      
      // Set as current project in context
      dispatch({ type: 'SET_CURRENT_PROJECT', payload: project });
      
      return project;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [fetchProjectById, dispatch]);
  
  // Create a new project
  const createProject = useCallback(async (projectData) => {
    if (!user) {
      setError('You must be logged in to create a project');
      return null;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const now = new Date().toISOString();
      
      const newProject = {
        userId: user.userId,
        projectName: projectData.name,
        description: projectData.description || '',
        bpm: projectData.bpm || 120,
        key: projectData.key || '',
        createdAt: now,
        updatedAt: now,
        isPublic: projectData.isPublic || false,
        coverArt: projectData.coverArt || '',
        tracks: projectData.tracks || [],
        samples: projectData.samples || []
      };
      
      // Insert into database
      const result = await insertData('projects', newProject);
      
      if (!result) {
        throw new Error('Failed to create project');
      }
      
      const createdProject = result[0];
      
      // Update context
      dispatch({ type: 'CREATE_PROJECT', payload: createdProject });
      
      return createdProject;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [user, insertData, dispatch]);
  
  // Save project changes
  const saveProject = useCallback(async (projectId, projectData) => {
    if (!user) {
      setError('You must be logged in to save a project');
      return false;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      const now = new Date().toISOString();
      
      const updates = {
        ...projectData,
        updatedAt: now
      };
      
      // Update in database
      const result = await updateData('projects', projectId, updates);
      
      if (!result) {
        throw new Error('Failed to save project');
      }
      
      const updatedProject = result[0];
      
      // Update context
      dispatch({ type: 'UPDATE_PROJECT', payload: updatedProject });
      
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [user, updateData, dispatch]);
  
  // Delete a project
  const deleteProject = useCallback(async (projectId) => {
    if (!user) {
      setError('You must be logged in to delete a project');
      return false;
    }
    
    try {
      setLoading(true);
      setError(null);
      
      // Delete from database
      const success = await deleteData('projects', projectId);
      
      if (!success) {
        throw new Error('Failed to delete project');
      }
      
      // Update context
      dispatch({ type: 'DELETE_PROJECT', payload: projectId });
      
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }, [user, deleteData, dispatch]);
  
  // Export project
  const exportProject = useCallback(async (projectId, exportOptions) => {
    try {
      setLoading(true);
      setError(null);
      
      // This would typically call a backend API to handle the export
      // For now, we'll simulate it with a timeout
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const exportedVersion = {
        versionId: `version-${Date.now()}`,
        projectId,
        name: exportOptions.name || 'Export',
        format: exportOptions.format || 'mp3',
        quality: exportOptions.quality || 'high',
        duration: 180, // This would come from the actual export
        fileSize: 5 * 1024 * 1024, // 5MB example
        downloadUrl: '/exports/example.mp3', // This would be a real URL
        createdAt: new Date().toISOString(),
        isPublished: false
      };
      
      // In a real implementation, we would save this to the database
      
      return exportedVersion;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);
  
  // Load projects on mount if user is logged in
  useEffect(() => {
    if (user) {
      loadProjects();
    }
  }, [user, loadProjects]);
  
  return {
    loading,
    error,
    projects: state.projects,
    currentProject: state.currentProject,
    loadProjects,
    loadProject,
    createProject,
    saveProject,
    deleteProject,
    exportProject
  };
}

