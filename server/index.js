const express = require("express");
const { createTodosRouter } = require("./todos");

function createApp() {
  const app = express();
  app.use(express.json());
  app.use("/api/todos", createTodosRouter());
  return app;
}

const PORT = process.env.PORT || 3001;

if (require.main === module) {
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = { createApp };
