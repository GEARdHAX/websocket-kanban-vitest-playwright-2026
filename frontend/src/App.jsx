import React from "react";
import { TaskProvider } from "./context/TaskContext";
import KanbanBoard from "./components/KanbanBoard";
import "./styles.css";

function App() {
  return (
    <TaskProvider>
      <div className="App">
        <h1>Real-time Kanban Board</h1>
        <KanbanBoard />
      </div>
    </TaskProvider>
  );
}

export default App;
