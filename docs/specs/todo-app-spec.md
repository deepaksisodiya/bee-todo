# Spec: Todo App

## Overview
A personal-use todo application with a React frontend and Node.js backend. Users can create, complete, and delete todos from a clean, functional interface. No authentication required.

## Slice 1: Add and List Todos

The walking skeleton — a user can add a todo and see it appear in a list.

- [x] User sees an input field and an "Add" button on the main page
- [x] User can type a todo title and submit it to add a new todo
- [x] Newly added todo appears in the list without a full page reload
- [x] Todo list displays all existing todos on page load
- [x] Each todo displays its title
- [x] Shows a helpful empty state when there are no todos
- [x] Adding a todo with an empty or whitespace-only title is prevented
- [x] User sees an error message if the server fails to save the todo

## Slice 2: Complete and Delete Todos

Users can mark todos as done and remove todos they no longer need.

- [x] Each todo has a checkbox (or toggle) to mark it as complete
- [x] Completed todos are visually distinct from incomplete todos (e.g., strikethrough)
- [x] Toggling a completed todo marks it as incomplete again
- [x] Each todo has a delete button
- [x] Deleting a todo removes it from the list without a full page reload
- [x] User sees an error message if completing or deleting fails on the server

## API Shape

```
GET    /api/todos          -> [{ id, title, completed }]
POST   /api/todos          <- { title }  -> { id, title, completed }
PATCH  /api/todos/:id      <- { completed }  -> { id, title, completed }
DELETE /api/todos/:id      -> 204 No Content
```

## Out of Scope
- User authentication or multi-user support
- Todo editing (changing the title after creation)
- Due dates, priorities, or categories
- Drag-and-drop reordering
- Persistence beyond server runtime (in-memory storage is acceptable)
- Deployment or production configuration

## Technical Context
- Patterns to follow: Standard React functional components with hooks; Express.js REST API
- Key dependencies: React (frontend), Node.js with Express (backend)
- Data storage: In-memory array on the server (no database required)
- Risk level: LOW
