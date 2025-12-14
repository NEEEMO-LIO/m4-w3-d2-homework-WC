const express = require("express");
const app = express();
const https = require("https");

const port = 3000;

/**
 * Array object model
 */
function allTodos() {
  return [
    {
      id: 1,
      name: "Finished writing a blogpost",
    },
    {
      id: 2,
      name: "Get pizza for dinner",
    },
    {
      id: 3,
      name: "Wake up at 7:30am",
    },
  ];
}

/**
 * Routes that retrieve data from the array object
 */
app.get("/", (req, res) => {
  res.send({
    date: new Date(),
    msg: "Greetings!",
  });
});

app.get("/todo", (req, res) => {
  res.send(allTodos());
});

app.get("/todo/:id", (req, res) => {
  const todoId = Math.abs(req.params.id);
  const todos = allTodos();
  const todo = todos.find((t) => t.id === todoId);
  res.send(todo);
});

/**
 * Route that retrieves data from an external API
 */
app.get("/joke", (req, res) => {
  const url = "https://api.chucknorris.io/jokes/random";

  https.get(url, (response) => {
    let data = "";

    response.on("data", (chunk) => {
      data += chunk;
    });

    response.on("end", () => {
      res.send(data);
    });
  });
});

/**
 * Port listener
 */
app.listen(port, () => {
  console.log(`Listening on port => ${port}`);
});

module.exports = app;