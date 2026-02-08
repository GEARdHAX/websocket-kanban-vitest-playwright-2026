import React, { createContext, useContext } from 'react';
import { useSocket } from '../hooks/useSocket';

const TaskContext = createContext(null);

export function TaskProvider({ children }) {
  const socketState = useSocket();
  
  return (
    <TaskContext.Provider value={socketState}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}
