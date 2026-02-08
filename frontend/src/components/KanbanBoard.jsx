import React, { useState } from 'react';
import { DndContext, DragOverlay, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { useTasks } from '../context/TaskContext';
import TaskColumn from './TaskColumn';
import TaskForm from './TaskForm';
import TaskChart from './TaskChart';
import LoadingIndicator from './LoadingIndicator';

const COLUMNS = ['todo', 'in-progress', 'done'];

export default function KanbanBoard() {
  const { tasks, isLoading, isConnected, createTask, updateTask, moveTask, deleteTask } = useTasks();
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [activeId, setActiveId] = useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 }
    })
  );

  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    setActiveId(null);

    if (!over) return;

    const taskId = active.id;
    const overId = over.id;

    if (COLUMNS.includes(overId)) {
      const task = tasks.find(t => t.id === taskId);
      if (task && task.column !== overId) {
        moveTask(taskId, overId);
      }
    } else {
      const overTask = tasks.find(t => t.id === overId);
      if (overTask) {
        const task = tasks.find(t => t.id === taskId);
        if (task && task.column !== overTask.column) {
          moveTask(taskId, overTask.column);
        }
      }
    }
  };

  const handleFormSubmit = (taskData) => {
    if (taskData.id) {
      updateTask(taskData);
    } else {
      createTask(taskData);
    }
    setShowForm(false);
    setEditingTask(null);
  };

  const handleEditTask = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleDeleteTask = (taskId) => {
    deleteTask(taskId);
  };

  const handleAddTask = () => {
    setEditingTask(null);
    setShowForm(true);
  };

  const getColumnTasks = (columnId) => {
    return tasks.filter(t => t.column === columnId);
  };

  if (isLoading) {
    return <LoadingIndicator />;
  }

  return (
    <div className="kanban-container">
      <div className="kanban-header">
        <div className="header-left">
          <h2>Kanban Board</h2>
          <span className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
            {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
          </span>
        </div>
        <button className="btn-add-task" onClick={handleAddTask} data-testid="add-task-btn">
          + Add Task
        </button>
      </div>

      <TaskChart tasks={tasks} />

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="kanban-board" data-testid="kanban-board">
          {COLUMNS.map(columnId => (
            <TaskColumn
              key={columnId}
              columnId={columnId}
              tasks={getColumnTasks(columnId)}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
            />
          ))}
        </div>
        
        <DragOverlay>
          {activeId && tasks.find(t => t.id === activeId) && (
            <div className="task-card dragging">
              {tasks.find(t => t.id === activeId)?.title}
            </div>
          )}
        </DragOverlay>
      </DndContext>

      {showForm && (
        <TaskForm
          task={editingTask}
          onSubmit={handleFormSubmit}
          onCancel={() => { setShowForm(false); setEditingTask(null); }}
        />
      )}
    </div>
  );
}
