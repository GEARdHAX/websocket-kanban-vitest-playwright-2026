import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import TaskCard from "../../components/TaskCard";

vi.mock("@dnd-kit/sortable", () => ({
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

const mockTask = {
  id: "test-1",
  title: "Test Task",
  description: "Test description",
  column: "todo",
  priority: "high",
  category: "bug",
  attachments: []
};

const mockTaskWithAttachment = {
  ...mockTask,
  attachments: [
    { name: "test.png", type: "image/png", url: "data:image/png;base64,test" }
  ]
};

describe("TaskCard", () => {
  const mockOnEdit = vi.fn();
  const mockOnDelete = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders task title and description", () => {
    render(<TaskCard task={mockTask} onEdit={mockOnEdit} onDelete={mockOnDelete} />);
    
    expect(screen.getByText("Test Task")).toBeInTheDocument();
    expect(screen.getByText("Test description")).toBeInTheDocument();
  });

  it("displays priority badge with correct text", () => {
    render(<TaskCard task={mockTask} onEdit={mockOnEdit} onDelete={mockOnDelete} />);
    
    const badge = screen.getByTestId("priority-badge");
    expect(badge).toHaveTextContent("high");
    expect(badge).toHaveStyle({ backgroundColor: "#ef4444" });
  });

  it("displays category tag", () => {
    render(<TaskCard task={mockTask} onEdit={mockOnEdit} onDelete={mockOnDelete} />);
    
    const tag = screen.getByTestId("category-tag");
    expect(tag).toHaveTextContent("bug");
  });

  it("shows attachment previews when attachments exist", () => {
    render(<TaskCard task={mockTaskWithAttachment} onEdit={mockOnEdit} onDelete={mockOnDelete} />);
    
    expect(screen.getByTestId("attachments")).toBeInTheDocument();
    expect(screen.getByRole("img")).toHaveAttribute("src", "data:image/png;base64,test");
  });

  it("calls onEdit when edit button is clicked", () => {
    render(<TaskCard task={mockTask} onEdit={mockOnEdit} onDelete={mockOnDelete} />);
    
    fireEvent.click(screen.getByTestId("edit-btn"));
    expect(mockOnEdit).toHaveBeenCalledWith(mockTask);
  });

  it("calls onDelete when delete button is clicked", () => {
    render(<TaskCard task={mockTask} onEdit={mockOnEdit} onDelete={mockOnDelete} />);
    
    fireEvent.click(screen.getByTestId("delete-btn"));
    expect(mockOnDelete).toHaveBeenCalledWith("test-1");
  });
});
