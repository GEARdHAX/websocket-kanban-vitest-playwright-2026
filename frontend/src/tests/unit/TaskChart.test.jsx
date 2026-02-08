import { render, screen } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import TaskChart from "../../components/TaskChart";

vi.mock("recharts", () => ({
  ResponsiveContainer: ({ children }) => <div>{children}</div>,
  PieChart: ({ children }) => <div data-testid="pie-chart">{children}</div>,
  Pie: ({ children }) => <div>{children}</div>,
  Cell: () => <div />,
  BarChart: ({ children }) => <div data-testid="bar-chart">{children}</div>,
  Bar: ({ children }) => <div>{children}</div>,
  XAxis: () => <div />,
  YAxis: () => <div />,
  Tooltip: () => <div />,
  Legend: () => <div />
}));

const mockTasks = [
  { id: "1", title: "Task 1", column: "todo", priority: "high", category: "bug" },
  { id: "2", title: "Task 2", column: "todo", priority: "medium", category: "feature" },
  { id: "3", title: "Task 3", column: "in-progress", priority: "low", category: "enhancement" },
  { id: "4", title: "Task 4", column: "done", priority: "high", category: "bug" },
  { id: "5", title: "Task 5", column: "done", priority: "medium", category: "feature" }
];

describe("TaskChart", () => {
  it("renders chart container", () => {
    render(<TaskChart tasks={mockTasks} />);
    expect(screen.getByTestId("task-chart")).toBeInTheDocument();
  });

  it("renders bar chart section", () => {
    render(<TaskChart tasks={mockTasks} />);
    expect(screen.getByText("Tasks by Status")).toBeInTheDocument();
    expect(screen.getByTestId("bar-chart")).toBeInTheDocument();
  });

  it("renders pie chart section", () => {
    render(<TaskChart tasks={mockTasks} />);
    expect(screen.getByText("Completion Rate")).toBeInTheDocument();
    expect(screen.getByTestId("pie-chart")).toBeInTheDocument();
  });

  it("displays correct completion percentage", () => {
    render(<TaskChart tasks={mockTasks} />);
    const percent = screen.getByTestId("completion-percent");
    expect(percent).toHaveTextContent("40%");
  });

  it("handles empty tasks array", () => {
    render(<TaskChart tasks={[]} />);
    const percent = screen.getByTestId("completion-percent");
    expect(percent).toHaveTextContent("0%");
  });

  it("handles all tasks in done column", () => {
    const allDoneTasks = [
      { id: "1", column: "done" },
      { id: "2", column: "done" }
    ];
    render(<TaskChart tasks={allDoneTasks} />);
    const percent = screen.getByTestId("completion-percent");
    expect(percent).toHaveTextContent("100%");
  });
});
