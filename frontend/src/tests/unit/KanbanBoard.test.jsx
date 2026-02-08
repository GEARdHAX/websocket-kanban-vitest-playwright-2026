import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import KanbanBoard from "../../components/KanbanBoard";

vi.mock("../../context/TaskContext", () => ({
  useTasks: () => ({
    tasks: [
      { id: "1", title: "Task 1", description: "Desc 1", column: "todo", priority: "high", category: "bug", attachments: [] },
      { id: "2", title: "Task 2", description: "Desc 2", column: "in-progress", priority: "medium", category: "feature", attachments: [] },
      { id: "3", title: "Task 3", description: "Desc 3", column: "done", priority: "low", category: "enhancement", attachments: [] }
    ],
    isLoading: false,
    isConnected: true,
    createTask: vi.fn(),
    updateTask: vi.fn(),
    moveTask: vi.fn(),
    deleteTask: vi.fn()
  })
}));

vi.mock("@dnd-kit/core", () => ({
  DndContext: ({ children }) => <div>{children}</div>,
  DragOverlay: ({ children }) => <div>{children}</div>,
  closestCenter: vi.fn(),
  PointerSensor: vi.fn(),
  useSensor: () => ({}),
  useSensors: () => [{}],
  useDroppable: () => ({ setNodeRef: vi.fn(), isOver: false })
}));

vi.mock("@dnd-kit/sortable", () => ({
  SortableContext: ({ children }) => <div>{children}</div>,
  verticalListSortingStrategy: vi.fn(),
  useSortable: () => ({
    attributes: {},
    listeners: {},
    setNodeRef: vi.fn(),
    transform: null,
    transition: null,
    isDragging: false
  })
}));

vi.mock("@dnd-kit/utilities", () => ({
  CSS: { Transform: { toString: () => null } }
}));

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }) => <div>{children}</div>,
  PieChart: ({ children }) => <div>{children}</div>,
  Pie: ({ children }) => <div>{children}</div>,
  Cell: () => <div />,
  BarChart: ({ children }) => <div>{children}</div>,
  Bar: ({ children }) => <div>{children}</div>,
  XAxis: () => <div />,
  YAxis: () => <div />,
  Tooltip: () => <div />,
  Legend: () => <div />
}));

describe("KanbanBoard", () => {
  it("renders kanban board with three columns", () => {
    render(<KanbanBoard />);
    
    expect(screen.getByTestId("column-todo")).toBeInTheDocument();
    expect(screen.getByTestId("column-in-progress")).toBeInTheDocument();
    expect(screen.getByTestId("column-done")).toBeInTheDocument();
  });

  it("renders add task button", () => {
    render(<KanbanBoard />);
    expect(screen.getByTestId("add-task-btn")).toBeInTheDocument();
  });

  it("displays task count in each column", () => {
    render(<KanbanBoard />);
    
    expect(screen.getByTestId("count-todo")).toHaveTextContent("1");
    expect(screen.getByTestId("count-in-progress")).toHaveTextContent("1");
    expect(screen.getByTestId("count-done")).toHaveTextContent("1");
  });

  it("shows task form when add button is clicked", () => {
    render(<KanbanBoard />);
    
    fireEvent.click(screen.getByTestId("add-task-btn"));
    
    expect(screen.getByTestId("task-form-modal")).toBeInTheDocument();
  });

  it("displays connection status", () => {
    render(<KanbanBoard />);
    expect(screen.getByText("🟢 Connected")).toBeInTheDocument();
  });

  it("renders task chart", () => {
    render(<KanbanBoard />);
    expect(screen.getByTestId("task-chart")).toBeInTheDocument();
  });
});
