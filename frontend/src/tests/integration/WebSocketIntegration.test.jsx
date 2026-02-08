import { render, screen, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { TaskProvider, useTasks } from "../../context/TaskContext";
import React from "react";

const mockSocketOn = vi.fn();
const mockSocketEmit = vi.fn();
const mockSocketDisconnect = vi.fn();

vi.mock("socket.io-client", () => ({
  io: () => ({
    on: mockSocketOn,
    emit: mockSocketEmit,
    disconnect: mockSocketDisconnect
  })
}));

function TestComponent() {
  const { tasks, isConnected, isLoading, createTask, updateTask, moveTask, deleteTask } = useTasks();
  
  return (
    <div>
      <span data-testid="loading">{isLoading.toString()}</span>
      <span data-testid="connected">{isConnected.toString()}</span>
      <span data-testid="task-count">{tasks.length}</span>
      <button data-testid="create-btn" onClick={() => createTask({ title: "New Task" })}>Create</button>
      <button data-testid="update-btn" onClick={() => updateTask({ id: "1", title: "Updated" })}>Update</button>
      <button data-testid="move-btn" onClick={() => moveTask("1", "done")}>Move</button>
      <button data-testid="delete-btn" onClick={() => deleteTask("1")}>Delete</button>
    </div>
  );
}

describe("WebSocket Integration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("handles socket connection event", async () => {
    mockSocketOn.mockImplementation((event, callback) => {
      if (event === "connect") {
        setTimeout(() => callback(), 0);
      }
    });

    render(
      <TaskProvider>
        <TestComponent />
      </TaskProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("connected")).toHaveTextContent("true");
    });
  });

  it("syncs tasks on connection", async () => {
    const mockTasks = [
      { id: "1", title: "Task 1", column: "todo" },
      { id: "2", title: "Task 2", column: "done" }
    ];

    mockSocketOn.mockImplementation((event, callback) => {
      if (event === "sync:tasks") {
        setTimeout(() => callback(mockTasks), 0);
      }
    });

    render(
      <TaskProvider>
        <TestComponent />
      </TaskProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("task-count")).toHaveTextContent("2");
      expect(screen.getByTestId("loading")).toHaveTextContent("false");
    });
  });

  it("emits task:create event when creating task", async () => {
    mockSocketOn.mockImplementation((event, callback) => {
      if (event === "sync:tasks") {
        setTimeout(() => callback([]), 0);
      }
    });

    render(
      <TaskProvider>
        <TestComponent />
      </TaskProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("loading")).toHaveTextContent("false");
    });

    screen.getByTestId("create-btn").click();

    expect(mockSocketEmit).toHaveBeenCalledWith("task:create", { title: "New Task" });
  });

  it("emits task:update event when updating task", async () => {
    mockSocketOn.mockImplementation((event, callback) => {
      if (event === "sync:tasks") {
        setTimeout(() => callback([]), 0);
      }
    });

    render(
      <TaskProvider>
        <TestComponent />
      </TaskProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("loading")).toHaveTextContent("false");
    });

    screen.getByTestId("update-btn").click();

    expect(mockSocketEmit).toHaveBeenCalledWith("task:update", { id: "1", title: "Updated" });
  });

  it("emits task:move event when moving task", async () => {
    mockSocketOn.mockImplementation((event, callback) => {
      if (event === "sync:tasks") {
        setTimeout(() => callback([]), 0);
      }
    });

    render(
      <TaskProvider>
        <TestComponent />
      </TaskProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("loading")).toHaveTextContent("false");
    });

    screen.getByTestId("move-btn").click();

    expect(mockSocketEmit).toHaveBeenCalledWith("task:move", { taskId: "1", newColumn: "done" });
  });

  it("emits task:delete event when deleting task", async () => {
    mockSocketOn.mockImplementation((event, callback) => {
      if (event === "sync:tasks") {
        setTimeout(() => callback([]), 0);
      }
    });

    render(
      <TaskProvider>
        <TestComponent />
      </TaskProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("loading")).toHaveTextContent("false");
    });

    screen.getByTestId("delete-btn").click();

    expect(mockSocketEmit).toHaveBeenCalledWith("task:delete", "1");
  });
});
