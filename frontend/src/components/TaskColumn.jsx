import React from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import TaskCard from './TaskCard';

const columnTitles = {
  'todo': 'To Do',
  'in-progress': 'In Progress',
  'done': 'Done'
};

const columnColors = {
  'todo': '#6366f1',
  'in-progress': '#f59e0b',
  'done': '#22c55e'
};

export default function TaskColumn({ columnId, tasks, onEditTask, onDeleteTask }) {
  const { setNodeRef, isOver } = useDroppable({ id: columnId });

  const taskIds = tasks.map(t => t.id);

  return (
    <div 
      ref={setNodeRef}
      className={`task-column ${isOver ? 'column-over' : ''}`}
      data-testid={`column-${columnId}`}
    >
      <div 
        className="column-header"
        style={{ borderTopColor: columnColors[columnId] }}
      >
        <h3>{columnTitles[columnId]}</h3>
        <span className="task-count" data-testid={`count-${columnId}`}>
          {tasks.length}
        </span>
      </div>
      
      <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
        <div className="column-content">
          {tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={onEditTask}
              onDelete={onDeleteTask}
            />
          ))}
          {tasks.length === 0 && (
            <div className="empty-column">
              <p>No tasks</p>
              <span>Drop tasks here</span>
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
}
