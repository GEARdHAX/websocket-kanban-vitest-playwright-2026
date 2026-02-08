require('dotenv').config();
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

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
