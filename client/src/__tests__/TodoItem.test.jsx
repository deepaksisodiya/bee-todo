import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TodoItem from "../TodoItem";

describe("TodoItem", () => {
  const incompleteTodo = { id: 1, title: "Buy milk", completed: false };
  const completedTodo = { id: 2, title: "Write tests", completed: true };

  it("renders a checkbox for the todo", () => {
    render(
      <TodoItem todo={incompleteTodo} onToggle={jest.fn()} onDelete={jest.fn()} />
    );

    expect(
      screen.getByRole("checkbox", { name: /Buy milk/ })
    ).toBeInTheDocument();
  });

  it("renders the checkbox unchecked for an incomplete todo", () => {
    render(
      <TodoItem todo={incompleteTodo} onToggle={jest.fn()} onDelete={jest.fn()} />
    );

    expect(screen.getByRole("checkbox", { name: /Buy milk/ })).not.toBeChecked();
  });

  it("renders the checkbox checked for a completed todo", () => {
    render(
      <TodoItem todo={completedTodo} onToggle={jest.fn()} onDelete={jest.fn()} />
    );

    expect(screen.getByRole("checkbox", { name: /Write tests/ })).toBeChecked();
  });

  it("displays the todo title", () => {
    render(
      <TodoItem todo={incompleteTodo} onToggle={jest.fn()} onDelete={jest.fn()} />
    );

    expect(screen.getByText("Buy milk")).toBeInTheDocument();
  });

  it("applies strikethrough style to a completed todo title", () => {
    render(
      <TodoItem todo={completedTodo} onToggle={jest.fn()} onDelete={jest.fn()} />
    );

    const title = screen.getByText("Write tests");
    expect(title).toHaveStyle({ textDecoration: "line-through" });
  });

  it("does not apply strikethrough style to an incomplete todo title", () => {
    render(
      <TodoItem todo={incompleteTodo} onToggle={jest.fn()} onDelete={jest.fn()} />
    );

    const title = screen.getByText("Buy milk");
    expect(title).not.toHaveStyle({ textDecoration: "line-through" });
  });

  it("calls onToggle with id and true when checking an incomplete todo", async () => {
    const user = userEvent.setup();
    const onToggle = jest.fn();

    render(
      <TodoItem todo={incompleteTodo} onToggle={onToggle} onDelete={jest.fn()} />
    );

    await user.click(screen.getByRole("checkbox", { name: /Buy milk/ }));

    expect(onToggle).toHaveBeenCalledWith(1, true);
  });

  it("calls onToggle with id and false when unchecking a completed todo", async () => {
    const user = userEvent.setup();
    const onToggle = jest.fn();

    render(
      <TodoItem todo={completedTodo} onToggle={onToggle} onDelete={jest.fn()} />
    );

    await user.click(screen.getByRole("checkbox", { name: /Write tests/ }));

    expect(onToggle).toHaveBeenCalledWith(2, false);
  });

  it("renders a delete button", () => {
    render(
      <TodoItem todo={incompleteTodo} onToggle={jest.fn()} onDelete={jest.fn()} />
    );

    expect(
      screen.getByRole("button", { name: /Delete "Buy milk"/ })
    ).toBeInTheDocument();
  });

  it("calls onDelete with the todo id when delete button is clicked", async () => {
    const user = userEvent.setup();
    const onDelete = jest.fn();

    render(
      <TodoItem todo={incompleteTodo} onToggle={jest.fn()} onDelete={onDelete} />
    );

    await user.click(screen.getByRole("button", { name: /Delete "Buy milk"/ }));

    expect(onDelete).toHaveBeenCalledWith(1);
  });
});
