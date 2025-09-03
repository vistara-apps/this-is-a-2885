import React, { createContext, useContext, useReducer } from 'react';

const ProjectContext = createContext();

const initialState = {
  currentProject: null,
  projects: [],
  samples: [],
  timeline: [],
  isPlaying: false,
  currentTime: 0,
  selectedSample: null,
};

function projectReducer(state, action) {
  switch (action.type) {
    case 'CREATE_PROJECT':
      return {
        ...state,
        currentProject: action.payload,
        projects: [...state.projects, action.payload],
      };
    case 'ADD_SAMPLE_TO_TIMELINE':
      return {
        ...state,
        timeline: [...state.timeline, action.payload],
      };
    case 'REMOVE_FROM_TIMELINE':
      return {
        ...state,
        timeline: state.timeline.filter(item => item.id !== action.payload),
      };
    case 'SET_PLAYING':
      return {
        ...state,
        isPlaying: action.payload,
      };
    case 'SET_CURRENT_TIME':
      return {
        ...state,
        currentTime: action.payload,
      };
    case 'SELECT_SAMPLE':
      return {
        ...state,
        selectedSample: action.payload,
      };
    default:
      return state;
  }
}

export function ProjectProvider({ children }) {
  const [state, dispatch] = useReducer(projectReducer, initialState);

  return (
    <ProjectContext.Provider value={{ state, dispatch }}>
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}

export default ProjectProvider;