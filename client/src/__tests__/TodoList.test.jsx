import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoList from "../TodoList";

describe("TodoList", () => {
  const noop = jest.fn();

  it("shows empty state message when there are no todos", () => {
    render(<TodoList todos={[]} onToggle={noop} onDelete={noop} />);

    expect(screen.getByText("No todos yet. Add one above!")).toBeInTheDocument();
  });

  it("does not render a list when there are no todos", () => {
    render(<TodoList todos={[]} onToggle={noop} onDelete={noop} />);

    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("renders each todo title", () => {
    const todos = [
      { id: 1, title: "Buy milk", completed: false },
      { id: 2, title: "Write tests", completed: false },
    ];

    render(<TodoList todos={todos} onToggle={noop} onDelete={noop} />);

    expect(screen.getByText("Buy milk")).toBeInTheDocument();
    expect(screen.getByText("Write tests")).toBeInTheDocument();
  });

  it("renders todos as list items", () => {
    const todos = [
      { id: 1, title: "First", completed: false },
      { id: 2, title: "Second", completed: false },
    ];

    render(<TodoList todos={todos} onToggle={noop} onDelete={noop} />);

    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
  });

  it("does not show empty state when todos exist", () => {
    const todos = [{ id: 1, title: "Something", completed: false }];

    render(<TodoList todos={todos} onToggle={noop} onDelete={noop} />);

    expect(screen.queryByText("No todos yet. Add one above!")).not.toBeInTheDocument();
  });

  it("renders a checkbox for each todo", () => {
    const todos = [
      { id: 1, title: "First", completed: false },
      { id: 2, title: "Second", completed: true },
    ];

    render(<TodoList todos={todos} onToggle={noop} onDelete={noop} />);

    expect(screen.getAllByRole("checkbox")).toHaveLength(2);
  });

  it("renders a delete button for each todo", () => {
    const todos = [
      { id: 1, title: "First", completed: false },
      { id: 2, title: "Second", completed: false },
    ];

    render(<TodoList todos={todos} onToggle={noop} onDelete={noop} />);

    expect(screen.getByRole("button", { name: /Delete "First"/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Delete "Second"/ })).toBeInTheDocument();
  });

  it("passes onToggle to each TodoItem", async () => {
    const user = userEvent.setup();
    const onToggle = jest.fn();
    const todos = [{ id: 1, title: "Toggle me", completed: false }];

    render(<TodoList todos={todos} onToggle={onToggle} onDelete={noop} />);

    await user.click(screen.getByRole("checkbox", { name: /Toggle me/ }));

    expect(onToggle).toHaveBeenCalledWith(1, true);
  });

  it("passes onDelete to each TodoItem", async () => {
    const user = userEvent.setup();
    const onDelete = jest.fn();
    const todos = [{ id: 1, title: "Delete me", completed: false }];

    render(<TodoList todos={todos} onToggle={noop} onDelete={onDelete} />);

    await user.click(screen.getByRole("button", { name: /Delete "Delete me"/ }));

    expect(onDelete).toHaveBeenCalledWith(1);
  });
});
