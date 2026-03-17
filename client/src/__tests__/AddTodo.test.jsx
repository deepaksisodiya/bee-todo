import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import AddTodo from "../AddTodo";

describe("AddTodo", () => {
  it("renders an input field and an Add button", () => {
    render(<AddTodo onAdd={jest.fn()} />);

    expect(screen.getByLabelText("Todo title")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
  });

  it("calls onAdd with trimmed title when form is submitted", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn().mockResolvedValue(undefined);

    render(<AddTodo onAdd={onAdd} />);

    await user.type(screen.getByLabelText("Todo title"), "  Buy groceries  ");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(onAdd).toHaveBeenCalledWith("Buy groceries");
  });

  it("clears the input after successful submission", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn().mockResolvedValue(undefined);

    render(<AddTodo onAdd={onAdd} />);

    const input = screen.getByLabelText("Todo title");
    await user.type(input, "New todo");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(input).toHaveValue("");
  });

  it("does not call onAdd when input is empty", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn();

    render(<AddTodo onAdd={onAdd} />);

    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(onAdd).not.toHaveBeenCalled();
  });

  it("disables the Add button when input is empty or whitespace-only", () => {
    render(<AddTodo onAdd={jest.fn()} />);

    expect(screen.getByRole("button", { name: "Add" })).toBeDisabled();
  });

  it("enables the Add button when input has non-whitespace text", async () => {
    const user = userEvent.setup();

    render(<AddTodo onAdd={jest.fn()} />);

    await user.type(screen.getByLabelText("Todo title"), "Something");

    expect(screen.getByRole("button", { name: "Add" })).toBeEnabled();
  });

  it("shows an error message when onAdd rejects", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn().mockRejectedValue(new Error("Failed to save todo"));

    render(<AddTodo onAdd={onAdd} />);

    await user.type(screen.getByLabelText("Todo title"), "Failing todo");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Failed to save todo");
  });

  it("does not clear the input when onAdd rejects", async () => {
    const user = userEvent.setup();
    const onAdd = jest.fn().mockRejectedValue(new Error("Server error"));

    render(<AddTodo onAdd={onAdd} />);

    const input = screen.getByLabelText("Todo title");
    await user.type(input, "Failing todo");
    await user.click(screen.getByRole("button", { name: "Add" }));

    await screen.findByRole("alert");
    expect(input).toHaveValue("Failing todo");
  });

  it("clears previous error when a new submission succeeds", async () => {
    const user = userEvent.setup();
    const onAdd = jest
      .fn()
      .mockRejectedValueOnce(new Error("Server error"))
      .mockResolvedValueOnce(undefined);

    render(<AddTodo onAdd={onAdd} />);

    const input = screen.getByLabelText("Todo title");

    await user.type(input, "First attempt");
    await user.click(screen.getByRole("button", { name: "Add" }));
    await screen.findByRole("alert");

    await user.type(input, "Second attempt");
    await user.click(screen.getByRole("button", { name: "Add" }));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
