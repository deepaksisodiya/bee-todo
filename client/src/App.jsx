import { useState, useEffect } from "react";
import AddTodo from "./AddTodo";
import TodoList from "./TodoList";
import {
  fetchTodos,
  addTodo as addTodoApi,
  toggleTodo as toggleTodoApi,
  deleteTodo as deleteTodoApi,
} from "./api";

export default function App() {
  const [todos, setTodos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTodos()
      .then(setTodos)
      .finally(() => setIsLoading(false));
  }, []);

  async function handleAddTodo(title) {
    const newTodo = await addTodoApi(title);
    setTodos((prev) => [...prev, newTodo]);
  }

  async function handleToggleTodo(id, completed) {
    setError(null);
    try {
      const updated = await toggleTodoApi(id, completed);
      setTodos((prev) =>
        prev.map((todo) => (todo.id === updated.id ? updated : todo))
      );
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteTodo(id) {
    setError(null);
    try {
      await deleteTodoApi(id);
      setTodos((prev) => prev.filter((todo) => todo.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  if (isLoading) {
    return <p className="loading">Loading...</p>;
  }

  return (
    <main className="app">
      <h1>Todos</h1>
      <AddTodo onAdd={handleAddTodo} />
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
      <TodoList
        todos={todos}
        onToggle={handleToggleTodo}
        onDelete={handleDeleteTodo}
      />
    </main>
  );
}
