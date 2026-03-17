export default function TodoItem({ todo, onToggle, onDelete }) {
  const titleStyle = todo.completed ? { textDecoration: "line-through" } : {};
  const titleClassName = todo.completed
    ? "todo-item-title todo-item-title--completed"
    : "todo-item-title";

  return (
    <li className="todo-item">
      <label className="todo-item-label">
        <input
          className="todo-item-checkbox"
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id, !todo.completed)}
          aria-label={`Mark "${todo.title}" as ${todo.completed ? "incomplete" : "complete"}`}
        />
        <span className={titleClassName} style={titleStyle}>{todo.title}</span>
      </label>
      <button
        className="todo-item-delete"
        onClick={() => onDelete(todo.id)}
        aria-label={`Delete "${todo.title}"`}
      >
        Delete
      </button>
    </li>
  );
}
