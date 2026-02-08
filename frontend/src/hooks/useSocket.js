import { useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

export function useSocket() {
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    socketRef.current = io(SOCKET_URL);

    socketRef.current.on('connect', () => {
      setIsConnected(true);
    });

    socketRef.current.on('disconnect', () => {
      setIsConnected(false);
    });

    socketRef.current.on('sync:tasks', (syncedTasks) => {
      setTasks(syncedTasks);
      setIsLoading(false);
    });

    socketRef.current.on('task:created', (task) => {
      setTasks(prev => [...prev, task]);
    });

    socketRef.current.on('task:updated', (updatedTask) => {
      setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));
    });

    socketRef.current.on('task:moved', ({ taskId, newColumn }) => {
      setTasks(prev => prev.map(t => t.id === taskId ? { ...t, column: newColumn } : t));
    });

    socketRef.current.on('task:deleted', (taskId) => {
      setTasks(prev => prev.filter(t => t.id !== taskId));
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const createTask = useCallback((taskData) => {
    socketRef.current?.emit('task:create', taskData);
  }, []);

  const updateTask = useCallback((taskData) => {
    socketRef.current?.emit('task:update', taskData);
  }, []);

  const moveTask = useCallback((taskId, newColumn) => {
    socketRef.current?.emit('task:move', { taskId, newColumn });
  }, []);

  const deleteTask = useCallback((taskId) => {
    socketRef.current?.emit('task:delete', taskId);
  }, []);

  return {
    tasks,
    isConnected,
    isLoading,
    createTask,
    updateTask,
    moveTask,
    deleteTask
  };
}
