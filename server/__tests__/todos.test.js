const request = require("supertest");
const { createApp } = require("../index");

describe("GET /api/todos", () => {
  it("returns an empty array when no todos exist", async () => {
    const app = createApp();

    const response = await request(app).get("/api/todos");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it("returns all existing todos", async () => {
    const app = createApp();
    await request(app)
      .post("/api/todos")
      .send({ title: "First" });
    await request(app)
      .post("/api/todos")
      .send({ title: "Second" });

    const response = await request(app).get("/api/todos");

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
    expect(response.body[0]).toMatchObject({ title: "First", completed: false });
    expect(response.body[1]).toMatchObject({ title: "Second", completed: false });
  });

  it("returns todos with id, title, and completed fields", async () => {
    const app = createApp();
    await request(app)
      .post("/api/todos")
      .send({ title: "Buy milk" });

    const response = await request(app).get("/api/todos");

    expect(response.body[0]).toHaveProperty("id");
    expect(response.body[0]).toHaveProperty("title", "Buy milk");
    expect(response.body[0]).toHaveProperty("completed", false);
  });
});

describe("POST /api/todos", () => {
  it("creates a new todo and returns it with 201 status", async () => {
    const app = createApp();

    const response = await request(app)
      .post("/api/todos")
      .send({ title: "Write tests" });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      title: "Write tests",
      completed: false,
    });
    expect(response.body.id).toBeDefined();
  });

  it("trims whitespace from the title", async () => {
    const app = createApp();

    const response = await request(app)
      .post("/api/todos")
      .send({ title: "  Buy groceries  " });

    expect(response.status).toBe(201);
    expect(response.body.title).toBe("Buy groceries");
  });

  it("rejects an empty title with 400 status", async () => {
    const app = createApp();

    const response = await request(app)
      .post("/api/todos")
      .send({ title: "" });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("error");
  });

  it("rejects a whitespace-only title with 400 status", async () => {
    const app = createApp();

    const response = await request(app)
      .post("/api/todos")
      .send({ title: "   " });

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("error");
  });

  it("rejects a missing title with 400 status", async () => {
    const app = createApp();

    const response = await request(app)
      .post("/api/todos")
      .send({});

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty("error");
  });

  it("assigns unique ids to each new todo", async () => {
    const app = createApp();

    const first = await request(app)
      .post("/api/todos")
      .send({ title: "First" });
    const second = await request(app)
      .post("/api/todos")
      .send({ title: "Second" });

    expect(first.body.id).not.toBe(second.body.id);
  });

  it("persists the created todo so GET returns it", async () => {
    const app = createApp();

    await request(app)
      .post("/api/todos")
      .send({ title: "Persisted todo" });

    const response = await request(app).get("/api/todos");
    expect(response.body).toHaveLength(1);
    expect(response.body[0].title).toBe("Persisted todo");
  });
});

describe("createStore", () => {
  const { createStore } = require("../todos");

  it("starts with an empty collection", () => {
    const store = createStore();

    expect(store.getAll()).toEqual([]);
  });

  it("adds a todo and returns it with id, title, and completed", () => {
    const store = createStore();

    const todo = store.add("Test todo");

    expect(todo).toEqual({ id: 1, title: "Test todo", completed: false });
  });

  it("returns all added todos", () => {
    const store = createStore();
    store.add("First");
    store.add("Second");

    const all = store.getAll();

    expect(all).toHaveLength(2);
    expect(all[0].title).toBe("First");
    expect(all[1].title).toBe("Second");
  });

  it("returns a copy of the array so external mutations do not affect the store", () => {
    const store = createStore();
    store.add("Original");

    const all = store.getAll();
    all.push({ id: 999, title: "Injected", completed: false });

    expect(store.getAll()).toHaveLength(1);
  });

  it("toggles a todo to completed and returns the updated todo", () => {
    const store = createStore();
    store.add("Toggle me");

    const toggled = store.toggle(1, true);

    expect(toggled).toEqual({ id: 1, title: "Toggle me", completed: true });
    expect(store.getAll()[0].completed).toBe(true);
  });

  it("toggles a completed todo back to incomplete", () => {
    const store = createStore();
    store.add("Toggle me");
    store.toggle(1, true);

    const toggled = store.toggle(1, false);

    expect(toggled.completed).toBe(false);
    expect(store.getAll()[0].completed).toBe(false);
  });

  it("returns null when toggling a non-existent todo", () => {
    const store = createStore();

    const result = store.toggle(999, true);

    expect(result).toBeNull();
  });

  it("removes a todo by id and returns true", () => {
    const store = createStore();
    store.add("Remove me");

    const removed = store.remove(1);

    expect(removed).toBe(true);
    expect(store.getAll()).toHaveLength(0);
  });

  it("returns false when removing a non-existent todo", () => {
    const store = createStore();

    const removed = store.remove(999);

    expect(removed).toBe(false);
  });
});

describe("PATCH /api/todos/:id", () => {
  it("marks a todo as completed", async () => {
    const app = createApp();
    const created = await request(app)
      .post("/api/todos")
      .send({ title: "Complete me" });

    const response = await request(app)
      .patch(`/api/todos/${created.body.id}`)
      .send({ completed: true });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      id: created.body.id,
      title: "Complete me",
      completed: true,
    });
  });

  it("marks a completed todo as incomplete again", async () => {
    const app = createApp();
    const created = await request(app)
      .post("/api/todos")
      .send({ title: "Toggle me" });

    await request(app)
      .patch(`/api/todos/${created.body.id}`)
      .send({ completed: true });

    const response = await request(app)
      .patch(`/api/todos/${created.body.id}`)
      .send({ completed: false });

    expect(response.status).toBe(200);
    expect(response.body.completed).toBe(false);
  });

  it("returns 404 for a non-existent todo", async () => {
    const app = createApp();

    const response = await request(app)
      .patch("/api/todos/999")
      .send({ completed: true });

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty("error");
  });

  it("persists the toggle so GET reflects the change", async () => {
    const app = createApp();
    const created = await request(app)
      .post("/api/todos")
      .send({ title: "Persist toggle" });

    await request(app)
      .patch(`/api/todos/${created.body.id}`)
      .send({ completed: true });

    const response = await request(app).get("/api/todos");
    expect(response.body[0].completed).toBe(true);
  });
});

describe("DELETE /api/todos/:id", () => {
  it("deletes a todo and returns 204", async () => {
    const app = createApp();
    const created = await request(app)
      .post("/api/todos")
      .send({ title: "Delete me" });

    const response = await request(app).delete(
      `/api/todos/${created.body.id}`
    );

    expect(response.status).toBe(204);
  });

  it("removes the todo so GET no longer returns it", async () => {
    const app = createApp();
    const created = await request(app)
      .post("/api/todos")
      .send({ title: "Gone soon" });

    await request(app).delete(`/api/todos/${created.body.id}`);

    const response = await request(app).get("/api/todos");
    expect(response.body).toHaveLength(0);
  });

  it("returns 404 for a non-existent todo", async () => {
    const app = createApp();

    const response = await request(app).delete("/api/todos/999");

    expect(response.status).toBe(404);
    expect(response.body).toHaveProperty("error");
  });
});
