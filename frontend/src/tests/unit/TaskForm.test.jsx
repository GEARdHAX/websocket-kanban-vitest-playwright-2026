import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import TaskForm from "../../components/TaskForm";

describe("TaskForm", () => {
  const mockOnSubmit = vi.fn();
  const mockOnCancel = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders form with all inputs", () => {
    render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
    
    expect(screen.getByTestId("title-input")).toBeInTheDocument();
    expect(screen.getByTestId("description-input")).toBeInTheDocument();
    expect(screen.getByTestId("priority-select")).toBeInTheDocument();
    expect(screen.getByTestId("category-select")).toBeInTheDocument();
    expect(screen.getByText("Add Files")).toBeInTheDocument();
  });

  it("priority dropdown has all options", () => {
    render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
    
    const select = screen.getByTestId("priority-select");
    expect(select).toHaveTextContent("Low");
    expect(select).toHaveTextContent("Medium");
    expect(select).toHaveTextContent("High");
  });

  it("category dropdown has all options", () => {
    render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
    
    const select = screen.getByTestId("category-select");
    expect(select).toHaveTextContent("Bug");
    expect(select).toHaveTextContent("Feature");
    expect(select).toHaveTextContent("Enhancement");
  });

  it("shows validation error when title is empty", async () => {
    render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
    
    fireEvent.click(screen.getByTestId("submit-btn"));
    
    await waitFor(() => {
      expect(screen.getByTestId("error-message")).toHaveTextContent("Title is required");
    });
    expect(mockOnSubmit).not.toHaveBeenCalled();
  });

  it("calls onSubmit with form data when valid", async () => {
    render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
    
    fireEvent.change(screen.getByTestId("title-input"), { target: { value: "New Task" } });
    fireEvent.change(screen.getByTestId("description-input"), { target: { value: "Description" } });
    fireEvent.change(screen.getByTestId("priority-select"), { target: { value: "high" } });
    fireEvent.change(screen.getByTestId("category-select"), { target: { value: "bug" } });
    
    fireEvent.click(screen.getByTestId("submit-btn"));
    
    await waitFor(() => {
      expect(mockOnSubmit).toHaveBeenCalledWith(expect.objectContaining({
        title: "New Task",
        description: "Description",
        priority: "high",
        category: "bug",
        column: "todo"
      }));
    });
  });

  it("populates form with existing task data when editing", () => {
    const existingTask = {
      id: "task-1",
      title: "Existing Task",
      description: "Existing description",
      priority: "low",
      category: "enhancement",
      attachments: []
    };
    
    render(<TaskForm task={existingTask} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
    
    expect(screen.getByTestId("title-input")).toHaveValue("Existing Task");
    expect(screen.getByTestId("description-input")).toHaveValue("Existing description");
    expect(screen.getByTestId("priority-select")).toHaveValue("low");
    expect(screen.getByTestId("category-select")).toHaveValue("enhancement");
  });

  it("calls onCancel when cancel button is clicked", () => {
    render(<TaskForm task={null} onSubmit={mockOnSubmit} onCancel={mockOnCancel} />);
    
    fireEvent.click(screen.getByText("Cancel"));
    expect(mockOnCancel).toHaveBeenCalled();
  });
});
