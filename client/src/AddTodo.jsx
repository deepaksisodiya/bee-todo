import { useState } from "react";

export default function AddTodo({ onAdd }) {
  const [title, setTitle] = useState("");
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();

    const trimmed = title.trim();
    if (!trimmed) {
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      await onAdd(trimmed);
      setTitle("");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="add-todo" onSubmit={handleSubmit}>
      <input
        className="add-todo-input"
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="What needs to be done?"
        aria-label="Todo title"
        disabled={isSubmitting}
      />
      <button
        className="add-todo-button"
        type="submit"
        disabled={isSubmitting || !title.trim()}
      >
        Add
      </button>
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
