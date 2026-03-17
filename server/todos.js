const express = require("express");

function createTodosRouter(store = createStore()) {
  const router = express.Router();

  router.get("/", (req, res) => {
    res.json(store.getAll());
  });

  router.post("/", (req, res) => {
    const title = (req.body.title || "").trim();

    if (!title) {
      return res.status(400).json({ error: "Title is required" });
    }

    const todo = store.add(title);
    res.status(201).json(todo);
  });

  router.patch("/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    const updated = store.toggle(id, req.body.completed);

    if (!updated) {
      return res.status(404).json({ error: "Todo not found" });
    }

    res.json(updated);
  });

  router.delete("/:id", (req, res) => {
    const id = parseInt(req.params.id, 10);
    const removed = store.remove(id);

    if (!removed) {
      return res.status(404).json({ error: "Todo not found" });
    }

    res.status(204).end();
  });

  return router;
}

function createStore() {
  let nextId = 1;
  const todos = [];

  return {
    getAll() {
      return [...todos];
    },

    add(title) {
      const todo = { id: nextId++, title, completed: false };
      todos.push(todo);
      return todo;
    },

    toggle(id, completed) {
      const todo = todos.find((t) => t.id === id);
      if (!todo) return null;
      todo.completed = Boolean(completed);
      return { ...todo };
    },

    remove(id) {
      const index = todos.findIndex((t) => t.id === id);
      if (index === -1) return false;
      todos.splice(index, 1);
      return true;
    },
  };
}

module.exports = { createTodosRouter, createStore };
