import { useState, useEffect, useCallback } from 'react';
import { getSamples, searchSamples, getSampleById, purchaseSampleLicense } from '../api/elevenMusic';
import { useProject } from '../context/ProjectContext';

/**
 * Custom hook for working with audio samples
 * Provides methods for fetching, searching, and managing samples
 */
export function useSamples() {
  const [samples, setSamples] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    genre: 'All',
    mood: 'All',
    licenseType: 'All',
    bpmRange: [0, 200],
    searchTerm: ''
  });
  
  const { state, dispatch } = useProject();
  
  // Fetch all samples
  const fetchSamples = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const fetchedSamples = await getSamples();
      setSamples(fetchedSamples);
      
      // Update samples in project context
      dispatch({ type: 'SET_SAMPLES', payload: fetchedSamples });
      
      return fetchedSamples;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, [dispatch]);
  
  // Search samples
  const searchSamplesWithFilters = useCallback(async (searchTerm, filterOptions = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      // Combine current filters with new filter options
      const combinedFilters = {
        ...filters,
        ...filterOptions,
        searchTerm
      };
      
      // Update filters state
      setFilters(combinedFilters);
      
      // Extract API-compatible filter parameters
      const apiFilters = {
        genre: combinedFilters.genre !== 'All' ? combinedFilters.genre : undefined,
        mood: combinedFilters.mood !== 'All' ? combinedFilters.mood : undefined,
        licenseType: combinedFilters.licenseType !== 'All' ? combinedFilters.licenseType : undefined,
        bpmMin: combinedFilters.bpmRange[0],
        bpmMax: combinedFilters.bpmRange[1]
      };
      
      // Search samples
      const searchResults = await searchSamples(searchTerm, apiFilters);
      setSamples(searchResults);
      
      return searchResults;
    } catch (err) {
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, [filters]);
  
  // Get sample by ID
  const fetchSampleById = useCallback(async (sampleId) => {
    try {
      setLoading(true);
      setError(null);
      
      const sample = await getSampleById(sampleId);
      return sample;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);
  
  // Purchase a sample license
  const purchaseSample = useCallback(async (sampleId, licenseType) => {
    try {
      setLoading(true);
      setError(null);
      
      const licenseInfo = await purchaseSampleLicense(sampleId, licenseType);
      
      // Update the sample in the local state
      setSamples(prevSamples => 
        prevSamples.map(sample => 
          sample.sampleId === sampleId 
            ? { ...sample, isOwned: true, licenseType, licenseDetails: licenseInfo }
            : sample
        )
      );
      
      // Update the sample in the project context
      dispatch({
        type: 'SET_SAMPLES',
        payload: samples.map(sample => 
          sample.sampleId === sampleId 
            ? { ...sample, isOwned: true, licenseType, licenseDetails: licenseInfo }
            : sample
        )
      });
      
      return licenseInfo;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLoading(false);
    }
  }, [samples, dispatch]);
  
  // Apply filters
  const applyFilters = useCallback((newFilters) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters
    }));
    
    // Re-search with new filters
    searchSamplesWithFilters(filters.searchTerm, newFilters);
  }, [filters.searchTerm, searchSamplesWithFilters]);
  
  // Select a sample
  const selectSample = useCallback((sample) => {
    dispatch({ type: 'SELECT_SAMPLE', payload: sample });
  }, [dispatch]);
  
  // Add sample to timeline
  const addSampleToTimeline = useCallback((sample) => {
    const timelineItem = {
      clipId: `clip-${Date.now()}`,
      trackId: 'track-1', // Default track ID
      sampleId: sample.sampleId,
      name: sample.name,
      startTime: 0,
      duration: sample.duration,
      offset: 0,
      gain: 1,
      loopEnabled: false,
      sample
    };
    
    dispatch({ type: 'ADD_SAMPLE_TO_TIMELINE', payload: timelineItem });
  }, [dispatch]);
  
  // Load initial samples
  useEffect(() => {
    fetchSamples();
  }, [fetchSamples]);
  
  return {
    samples,
    loading,
    error,
    filters,
    fetchSamples,
    searchSamples: searchSamplesWithFilters,
    fetchSampleById,
    purchaseSample,
    applyFilters,
    selectSample,
    addSampleToTimeline
  };
}

