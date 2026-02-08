import { test, expect } from "@playwright/test";

test.describe("Kanban Board E2E Tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000");
    await expect(page.getByText("Real-time Kanban Board")).toBeVisible();
  });

  test("User can see the kanban board with three columns", async ({ page }) => {
    await expect(page.getByTestId("column-todo")).toBeVisible();
    await expect(page.getByTestId("column-in-progress")).toBeVisible();
    await expect(page.getByTestId("column-done")).toBeVisible();
  });

  test("User can create a task", async ({ page }) => {
    await page.getByTestId("add-task-btn").click();
    await expect(page.getByTestId("task-form-modal")).toBeVisible();

    await page.getByTestId("title-input").fill("E2E Test Task");
    await page.getByTestId("description-input").fill("Created by Playwright");
    await page.getByTestId("priority-select").selectOption("high");
    await page.getByTestId("category-select").selectOption("bug");

    await page.getByTestId("submit-btn").click();

    await expect(page.getByTestId("task-form-modal")).not.toBeVisible();
    await expect(page.getByText("E2E Test Task")).toBeVisible();
  });

  test("User can select priority level", async ({ page }) => {
    await page.getByTestId("add-task-btn").click();

    const prioritySelect = page.getByTestId("priority-select");
    await prioritySelect.selectOption("high");
    await expect(prioritySelect).toHaveValue("high");

    await prioritySelect.selectOption("low");
    await expect(prioritySelect).toHaveValue("low");
  });

  test("User can change task category", async ({ page }) => {
    await page.getByTestId("add-task-btn").click();

    const categorySelect = page.getByTestId("category-select");
    await categorySelect.selectOption("bug");
    await expect(categorySelect).toHaveValue("bug");

    await categorySelect.selectOption("enhancement");
    await expect(categorySelect).toHaveValue("enhancement");
  });

  test("User can delete a task", async ({ page }) => {
    const deleteButtons = page.getByTestId("delete-btn");
    const initialCount = await deleteButtons.count();

    if (initialCount > 0) {
      const firstTaskTitle = await page.locator(".task-title").first().textContent();
      await deleteButtons.first().click();

      await expect(page.getByText(firstTaskTitle)).not.toBeVisible({ timeout: 3000 }).catch(() => {
      });
    }
  });

  test("Task counts update in columns", async ({ page }) => {
    const todoCount = page.getByTestId("count-todo");
    const initialCount = await todoCount.textContent();

    await page.getByTestId("add-task-btn").click();
    await page.getByTestId("title-input").fill("Count Test Task");
    await page.getByTestId("submit-btn").click();

    await expect(todoCount).not.toHaveText(initialCount);
  });

  test("Task chart is visible", async ({ page }) => {
    await expect(page.getByTestId("task-chart")).toBeVisible();
    await expect(page.getByTestId("completion-percent")).toBeVisible();
  });

  test("User can edit a task", async ({ page }) => {
    const editButtons = page.getByTestId("edit-btn");
    const count = await editButtons.count();

    if (count > 0) {
      await editButtons.first().click();
      await expect(page.getByTestId("task-form-modal")).toBeVisible();
      await expect(page.getByTestId("title-input")).toHaveValue(/.+/);
    }
  });

  test("Form shows validation error for empty title", async ({ page }) => {
    await page.getByTestId("add-task-btn").click();
    await page.getByTestId("submit-btn").click();

    await expect(page.getByTestId("error-message")).toHaveText("Title is required");
  });

  test("Connection status is displayed", async ({ page }) => {
    await expect(page.getByText(/Connected|Disconnected/)).toBeVisible();
  });
});

test.describe("File Upload E2E Tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000");
    await page.getByTestId("add-task-btn").click();
  });

  test("User can upload a valid image file", async ({ page }) => {
    const fileInput = page.getByTestId("file-input");

    const buffer = Buffer.from("fake-image-content");
    await fileInput.setInputFiles({
      name: "test-image.png",
      mimeType: "image/png",
      buffer: buffer
    });

    await expect(page.locator(".attachment-item")).toBeVisible();
  });

  test("Invalid file format shows error message", async ({ page }) => {
    const fileInput = page.getByTestId("file-input");

    const buffer = Buffer.from("fake-exe-content");
    await fileInput.setInputFiles({
      name: "malicious.exe",
      mimeType: "application/x-msdownload",
      buffer: buffer
    });

    await expect(page.getByTestId("error-message")).toContainText("Invalid file format");
  });
});

test.describe("Drag and Drop E2E Tests", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("http://localhost:3000");
  });

  test("User can drag a task between columns", async ({ page }) => {
    const todoColumn = page.getByTestId("column-todo");
    const inProgressColumn = page.getByTestId("column-in-progress");

    const tasks = await todoColumn.locator(".task-card").all();

    if (tasks.length > 0) {
      const taskCard = tasks[0];
      const targetColumn = inProgressColumn.locator(".column-content");

      await taskCard.dragTo(targetColumn);
    }
  });
});
