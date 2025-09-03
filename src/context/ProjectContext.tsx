import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { ProjectState, Project, Sample, AudioClip } from '../types';

// Define action types
type ProjectAction = 
  | { type: 'CREATE_PROJECT'; payload: Project }
  | { type: 'UPDATE_PROJECT'; payload: Project }
  | { type: 'SET_CURRENT_PROJECT'; payload: Project }
  | { type: 'ADD_SAMPLE_TO_TIMELINE'; payload: AudioClip }
  | { type: 'REMOVE_FROM_TIMELINE'; payload: string }
  | { type: 'SET_PLAYING'; payload: boolean }
  | { type: 'SET_CURRENT_TIME'; payload: number }
  | { type: 'SELECT_SAMPLE'; payload: Sample | null }
  | { type: 'SET_SAMPLES'; payload: Sample[] }
  | { type: 'ADD_SAMPLE'; payload: Sample }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null };

// Define context type
interface ProjectContextType {
  state: ProjectState;
  dispatch: React.Dispatch<ProjectAction>;
}

// Create context
const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

// Initial state
const initialState: ProjectState = {
  currentProject: null,
  projects: [],
  samples: [],
  timeline: [],
  isPlaying: false,
  currentTime: 0,
  selectedSample: null,
  isLoading: false,
  error: null,
};

// Reducer function
function projectReducer(state: ProjectState, action: ProjectAction): ProjectState {
  switch (action.type) {
    case 'CREATE_PROJECT':
      return {
        ...state,
        currentProject: action.payload,
        projects: [...state.projects, action.payload],
        isLoading: false,
        error: null,
      };
    
    case 'UPDATE_PROJECT':
      return {
        ...state,
        currentProject: action.payload,
        projects: state.projects.map(project => 
          project.projectId === action.payload.projectId ? action.payload : project
        ),
        isLoading: false,
        error: null,
      };
    
    case 'SET_CURRENT_PROJECT':
      return {
        ...state,
        currentProject: action.payload,
        timeline: action.payload.tracks.flatMap(track => track.clips),
        isLoading: false,
        error: null,
      };
    
    case 'ADD_SAMPLE_TO_TIMELINE':
      return {
        ...state,
        timeline: [...state.timeline, action.payload],
      };
    
    case 'REMOVE_FROM_TIMELINE':
      return {
        ...state,
        timeline: state.timeline.filter(item => item.clipId !== action.payload),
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
    
    case 'SET_SAMPLES':
      return {
        ...state,
        samples: action.payload,
        isLoading: false,
        error: null,
      };
    
    case 'ADD_SAMPLE':
      return {
        ...state,
        samples: [...state.samples, action.payload],
      };
    
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };
    
    default:
      return state;
  }
}

// Provider component
interface ProjectProviderProps {
  children: ReactNode;
}

export function ProjectProvider({ children }: ProjectProviderProps) {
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

export default ProjectProvider;

