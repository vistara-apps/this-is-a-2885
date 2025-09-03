import React, { createContext, useContext, useReducer } from 'react';

// Initial state
const initialState = {
  projects: [],
  currentProject: null,
  samples: [],
  selectedSample: null,
  isPlaying: false,
  currentTime: 0,
  timeline: [],
  tracks: [
    { id: 'track-1', name: 'Track 1', color: 'blue', muted: false, solo: false, volume: 1 }
  ]
};

// Action types
const actionTypes = {
  SET_PROJECTS: 'SET_PROJECTS',
  SET_CURRENT_PROJECT: 'SET_CURRENT_PROJECT',
  CREATE_PROJECT: 'CREATE_PROJECT',
  UPDATE_PROJECT: 'UPDATE_PROJECT',
  DELETE_PROJECT: 'DELETE_PROJECT',
  SET_SAMPLES: 'SET_SAMPLES',
  SELECT_SAMPLE: 'SELECT_SAMPLE',
  ADD_SAMPLE_TO_TIMELINE: 'ADD_SAMPLE_TO_TIMELINE',
  REMOVE_SAMPLE_FROM_TIMELINE: 'REMOVE_SAMPLE_FROM_TIMELINE',
  UPDATE_TIMELINE_ITEM: 'UPDATE_TIMELINE_ITEM',
  ADD_TRACK: 'ADD_TRACK',
  UPDATE_TRACK: 'UPDATE_TRACK',
  REMOVE_TRACK: 'REMOVE_TRACK',
  SET_PLAYING: 'SET_PLAYING',
  SET_CURRENT_TIME: 'SET_CURRENT_TIME'
};

// Reducer function
function projectReducer(state, action) {
  switch (action.type) {
    case actionTypes.SET_PROJECTS:
      return {
        ...state,
        projects: action.payload
      };
    
    case actionTypes.SET_CURRENT_PROJECT:
      return {
        ...state,
        currentProject: action.payload
      };
    
    case actionTypes.CREATE_PROJECT:
      return {
        ...state,
        projects: [...state.projects, action.payload],
        currentProject: action.payload
      };
    
    case actionTypes.UPDATE_PROJECT:
      return {
        ...state,
        projects: state.projects.map(project => 
          project.projectId === action.payload.projectId ? action.payload : project
        ),
        currentProject: state.currentProject?.projectId === action.payload.projectId 
          ? action.payload 
          : state.currentProject
      };
    
    case actionTypes.DELETE_PROJECT:
      return {
        ...state,
        projects: state.projects.filter(project => project.projectId !== action.payload),
        currentProject: state.currentProject?.projectId === action.payload 
          ? null 
          : state.currentProject
      };
    
    case actionTypes.SET_SAMPLES:
      return {
        ...state,
        samples: action.payload
      };
    
    case actionTypes.SELECT_SAMPLE:
      return {
        ...state,
        selectedSample: action.payload
      };
    
    case actionTypes.ADD_SAMPLE_TO_TIMELINE:
      return {
        ...state,
        timeline: [...state.timeline, action.payload]
      };
    
    case actionTypes.REMOVE_SAMPLE_FROM_TIMELINE:
      return {
        ...state,
        timeline: state.timeline.filter(item => item.clipId !== action.payload)
      };
    
    case actionTypes.UPDATE_TIMELINE_ITEM:
      return {
        ...state,
        timeline: state.timeline.map(item => 
          item.clipId === action.payload.clipId ? action.payload : item
        )
      };
    
    case actionTypes.ADD_TRACK:
      return {
        ...state,
        tracks: [...state.tracks, action.payload]
      };
    
    case actionTypes.UPDATE_TRACK:
      return {
        ...state,
        tracks: state.tracks.map(track => 
          track.id === action.payload.id ? action.payload : track
        )
      };
    
    case actionTypes.REMOVE_TRACK:
      return {
        ...state,
        tracks: state.tracks.filter(track => track.id !== action.payload),
        timeline: state.timeline.filter(item => item.trackId !== action.payload)
      };
    
    case actionTypes.SET_PLAYING:
      return {
        ...state,
        isPlaying: action.payload
      };
    
    case actionTypes.SET_CURRENT_TIME:
      return {
        ...state,
        currentTime: action.payload
      };
    
    default:
      return state;
  }
}

// Create context
const ProjectContext = createContext();

// Provider component
export function ProjectProvider({ children }) {
  const [state, dispatch] = useReducer(projectReducer, initialState);
  
  return (
    <ProjectContext.Provider value={{ state, dispatch }}>
      {children}
    </ProjectContext.Provider>
  );
}

// Custom hook to use the project context
export function useProject() {
  const context = useContext(ProjectContext);
  
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  
  return context;
}

export default ProjectContext;

