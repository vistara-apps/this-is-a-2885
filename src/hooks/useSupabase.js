import { useCallback } from 'react';
import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Create Supabase client
const supabase = createClient(supabaseUrl, supabaseKey);

/**
 * Custom hook for Supabase interactions
 * Provides methods for database operations
 */
export function useSupabase() {
  // Fetch projects for a user
  const fetchProjects = useCallback(async (userId) => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('userId', userId)
        .order('updatedAt', { ascending: false });
      
      if (error) {
        throw error;
      }
      
      return data || [];
    } catch (err) {
      console.error('Error fetching projects:', err);
      return [];
    }
  }, []);
  
  // Fetch a specific project by ID
  const fetchProjectById = useCallback(async (projectId) => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('projectId', projectId)
        .single();
      
      if (error) {
        throw error;
      }
      
      return data;
    } catch (err) {
      console.error(`Error fetching project ${projectId}:`, err);
      return null;
    }
  }, []);
  
  // Insert data into a table
  const insertData = useCallback(async (table, data) => {
    try {
      const { data: result, error } = await supabase
        .from(table)
        .insert([data])
        .select();
      
      if (error) {
        throw error;
      }
      
      return result;
    } catch (err) {
      console.error(`Error inserting data into ${table}:`, err);
      return null;
    }
  }, []);
  
  // Update data in a table
  const updateData = useCallback(async (table, id, data) => {
    try {
      const { data: result, error } = await supabase
        .from(table)
        .update(data)
        .eq('id', id)
        .select();
      
      if (error) {
        throw error;
      }
      
      return result;
    } catch (err) {
      console.error(`Error updating data in ${table}:`, err);
      return null;
    }
  }, []);
  
  // Delete data from a table
  const deleteData = useCallback(async (table, id) => {
    try {
      const { error } = await supabase
        .from(table)
        .delete()
        .eq('id', id);
      
      if (error) {
        throw error;
      }
      
      return true;
    } catch (err) {
      console.error(`Error deleting data from ${table}:`, err);
      return false;
    }
  }, []);
  
  // Upload a file to storage
  const uploadFile = useCallback(async (bucket, path, file) => {
    try {
      const { data, error } = await supabase.storage
        .from(bucket)
        .upload(path, file, {
          cacheControl: '3600',
          upsert: true
        });
      
      if (error) {
        throw error;
      }
      
      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from(bucket)
        .getPublicUrl(path);
      
      return { path: data.path, url: publicUrl };
    } catch (err) {
      console.error(`Error uploading file to ${bucket}/${path}:`, err);
      return null;
    }
  }, []);
  
  // Delete a file from storage
  const deleteFile = useCallback(async (bucket, path) => {
    try {
      const { error } = await supabase.storage
        .from(bucket)
        .remove([path]);
      
      if (error) {
        throw error;
      }
      
      return true;
    } catch (err) {
      console.error(`Error deleting file from ${bucket}/${path}:`, err);
      return false;
    }
  }, []);
  
  return {
    supabase,
    fetchProjects,
    fetchProjectById,
    insertData,
    updateData,
    deleteData,
    uploadFile,
    deleteFile
  };
}

