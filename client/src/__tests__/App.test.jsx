import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";
import * as api from "../api";

jest.mock("../api");

describe("App", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("displays all existing todos on page load", async () => {
    api.fetchTodos.mockResolvedValue([
      { id: 1, title: "Existing todo", completed: false },
    ]);

    render(<App />);

    expect(await screen.findByText("Existing todo")).toBeInTheDocument();
  });

  it("shows empty state when server returns no todos", async () => {
    api.fetchTodos.mockResolvedValue([]);

    render(<App />);

    expect(
      await screen.findByText("No todos yet. Add one above!")
    ).toBeInTheDocument();
  });

  it("shows loading state initially", () => {
    api.fetchTodos.mockReturnValue(new Promise(() => {}));

    render(<App />);

    expect(screen.getByText("Loading...")).toBeInTheDocument();
  });

  it("adds a new todo to the list without a full page reload", async () => {
    const user = userEvent.setup();
    api.fetchTodos.mockResolvedValue([]);
    api.addTodo.mockResolvedValue({
      id: 1,
      title: "New todo",
      completed: false,
    });

    render(<App />);

    await screen.findByText("No todos yet. Add one above!");

    await user.type(screen.getByLabelText("Todo title"), "New todo");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(await screen.findByText("New todo")).toBeInTheDocument();
    expect(
      screen.queryByText("No todos yet. Add one above!")
    ).not.toBeInTheDocument();
  });

  it("renders the input field and Add button on the main page", async () => {
    api.fetchTodos.mockResolvedValue([]);

    render(<App />);

    await screen.findByText("No todos yet. Add one above!");

    expect(screen.getByLabelText("Todo title")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
  });

  it("toggles a todo to completed when its checkbox is clicked", async () => {
    const user = userEvent.setup();
    api.fetchTodos.mockResolvedValue([
      { id: 1, title: "Toggle me", completed: false },
    ]);
    api.toggleTodo.mockResolvedValue({
      id: 1,
      title: "Toggle me",
      completed: true,
    });

    render(<App />);

    const checkbox = await screen.findByRole("checkbox", { name: /Toggle me/ });
    await user.click(checkbox);

    expect(api.toggleTodo).toHaveBeenCalledWith(1, true);
    expect(await screen.findByRole("checkbox", { name: /Toggle me/ })).toBeChecked();
  });

  it("toggles a completed todo back to incomplete", async () => {
    const user = userEvent.setup();
    api.fetchTodos.mockResolvedValue([
      { id: 1, title: "Done task", completed: true },
    ]);
    api.toggleTodo.mockResolvedValue({
      id: 1,
      title: "Done task",
      completed: false,
    });

    render(<App />);

    const checkbox = await screen.findByRole("checkbox", { name: /Done task/ });
    await user.click(checkbox);

    expect(api.toggleTodo).toHaveBeenCalledWith(1, false);
    expect(await screen.findByRole("checkbox", { name: /Done task/ })).not.toBeChecked();
  });

  it("removes a todo from the list when delete button is clicked", async () => {
    const user = userEvent.setup();
    api.fetchTodos.mockResolvedValue([
      { id: 1, title: "Delete me", completed: false },
    ]);
    api.deleteTodo.mockResolvedValue(undefined);

    render(<App />);

    await screen.findByText("Delete me");
    await user.click(screen.getByRole("button", { name: /Delete "Delete me"/ }));

    expect(api.deleteTodo).toHaveBeenCalledWith(1);
    await screen.findByText("No todos yet. Add one above!");
    expect(screen.queryByText("Delete me")).not.toBeInTheDocument();
  });

  it("shows an error message when toggling a todo fails", async () => {
    const user = userEvent.setup();
    api.fetchTodos.mockResolvedValue([
      { id: 1, title: "Fail toggle", completed: false },
    ]);
    api.toggleTodo.mockRejectedValue(new Error("Failed to update todo"));

    render(<App />);

    const checkbox = await screen.findByRole("checkbox", { name: /Fail toggle/ });
    await user.click(checkbox);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Failed to update todo"
    );
  });

  it("shows an error message when deleting a todo fails", async () => {
    const user = userEvent.setup();
    api.fetchTodos.mockResolvedValue([
      { id: 1, title: "Fail delete", completed: false },
    ]);
    api.deleteTodo.mockRejectedValue(new Error("Failed to delete todo"));

    render(<App />);

    await screen.findByText("Fail delete");
    await user.click(screen.getByRole("button", { name: /Delete "Fail delete"/ }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Failed to delete todo"
    );
  });

  it("keeps the todo in the list when delete fails", async () => {
    const user = userEvent.setup();
    api.fetchTodos.mockResolvedValue([
      { id: 1, title: "Still here", completed: false },
    ]);
    api.deleteTodo.mockRejectedValue(new Error("Failed to delete todo"));

    render(<App />);

    await screen.findByText("Still here");
    await user.click(screen.getByRole("button", { name: /Delete "Still here"/ }));

    await screen.findByRole("alert");
    expect(screen.getByText("Still here")).toBeInTheDocument();
  });

  it("clears previous error when a subsequent toggle succeeds", async () => {
    const user = userEvent.setup();
    api.fetchTodos.mockResolvedValue([
      { id: 1, title: "Retry todo", completed: false },
    ]);
    api.toggleTodo
      .mockRejectedValueOnce(new Error("Failed to update todo"))
      .mockResolvedValueOnce({ id: 1, title: "Retry todo", completed: true });

    render(<App />);

    const checkbox = await screen.findByRole("checkbox", { name: /Retry todo/ });
    await user.click(checkbox);
    await screen.findByRole("alert");

    await user.click(checkbox);

    await screen.findByRole("checkbox", { name: /Retry todo/ });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
