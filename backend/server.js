const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { v4: uuidv4 } = require("uuid");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { 
  cors: { origin: "*" },
  maxHttpBufferSize: 1e8 // 100MB
});

const tasks = new Map();

const addSampleTasks = () => {
  const sampleTasks = [
    {
      id: uuidv4(),
      title: "Setup project structure",
      description: "Initialize the React app with Vite",
      column: "done",
      priority: "high",
      category: "feature",
      attachments: [],
      createdAt: Date.now()
    },
    {
      id: uuidv4(),
      title: "Implement drag and drop",
      description: "Add DnD-kit for task movement",
      column: "in-progress",
      priority: "high",
      category: "feature",
      attachments: [],
      createdAt: Date.now()
    },
    {
      id: uuidv4(),
      title: "Add unit tests",
      description: "Write Vitest tests for components",
      column: "todo",
      priority: "medium",
      category: "enhancement",
      attachments: [],
      createdAt: Date.now()
    },
    {
      id: uuidv4(),
      title: "Fix styling issues",
      description: "Resolve CSS layout bugs on mobile",
      column: "todo",
      priority: "low",
      category: "bug",
      attachments: [],
      createdAt: Date.now()
    }
  ];
  sampleTasks.forEach(task => tasks.set(task.id, task));
};

addSampleTasks();

io.on("connection", (socket) => {
  console.log("A user connected:", socket.id);

  socket.emit("sync:tasks", Array.from(tasks.values()));

  socket.on("task:create", (taskData) => {
    const task = {
      id: uuidv4(),
      title: taskData.title || "Untitled Task",
      description: taskData.description || "",
      column: taskData.column || "todo",
      priority: taskData.priority || "medium",
      category: taskData.category || "feature",
      attachments: taskData.attachments || [],
      createdAt: Date.now()
    };
    tasks.set(task.id, task);
    io.emit("task:created", task);
  });

  socket.on("task:update", (taskData) => {
    if (tasks.has(taskData.id)) {
      const existingTask = tasks.get(taskData.id);
      const updatedTask = { ...existingTask, ...taskData };
      tasks.set(taskData.id, updatedTask);
      io.emit("task:updated", updatedTask);
    }
  });

  socket.on("task:move", ({ taskId, newColumn }) => {
    if (tasks.has(taskId)) {
      const task = tasks.get(taskId);
      task.column = newColumn;
      tasks.set(taskId, task);
      io.emit("task:moved", { taskId, newColumn });
    }
  });

  socket.on("task:delete", (taskId) => {
    if (tasks.has(taskId)) {
      tasks.delete(taskId);
      io.emit("task:deleted", taskId);
    }
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(5000, () => console.log("Server running on port 5000"));
