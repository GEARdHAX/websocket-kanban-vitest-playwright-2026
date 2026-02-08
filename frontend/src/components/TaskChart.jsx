import React from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';

const COLORS = {
  'todo': '#6366f1',
  'in-progress': '#f59e0b',
  'done': '#22c55e'
};

export default function TaskChart({ tasks }) {
  const todoCount = tasks.filter(t => t.column === 'todo').length;
  const inProgressCount = tasks.filter(t => t.column === 'in-progress').length;
  const doneCount = tasks.filter(t => t.column === 'done').length;
  const total = tasks.length;
  const completionPercent = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  const barData = [
    { name: 'To Do', count: todoCount, fill: COLORS['todo'] },
    { name: 'In Progress', count: inProgressCount, fill: COLORS['in-progress'] },
    { name: 'Done', count: doneCount, fill: COLORS['done'] }
  ];

  const pieData = [
    { name: 'Completed', value: doneCount, fill: '#22c55e' },
    { name: 'Remaining', value: total - doneCount, fill: '#e5e7eb' }
  ];

  return (
    <div className="task-chart" data-testid="task-chart">
      <div className="chart-section">
        <h3>Tasks by Status</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={barData}>
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {barData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      
      <div className="chart-section">
        <h3>Completion Rate</h3>
        <div className="pie-container">
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={70}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Legend />
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="completion-text" data-testid="completion-percent">
            {completionPercent}%
          </div>
        </div>
      </div>
    </div>
  );
}
