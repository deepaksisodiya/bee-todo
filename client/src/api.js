const DEFAULT_BASE_URL = "/api/todos";

export async function fetchTodos(baseUrl = DEFAULT_BASE_URL) {
  const response = await fetch(baseUrl);
  if (!response.ok) {
    throw new Error("Failed to load todos");
  }
  return response.json();
}

export async function addTodo(title, baseUrl = DEFAULT_BASE_URL) {
  const response = await fetch(baseUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  if (!response.ok) {
    throw new Error("Failed to save todo");
  }
  return response.json();
}

export async function toggleTodo(id, completed, baseUrl = DEFAULT_BASE_URL) {
  const response = await fetch(`${baseUrl}/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ completed }),
  });
  if (!response.ok) {
    throw new Error("Failed to update todo");
  }
  return response.json();
}

export async function deleteTodo(id, baseUrl = DEFAULT_BASE_URL) {
  const response = await fetch(`${baseUrl}/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Failed to delete todo");
  }
}
