import express from "express";
import { log } from "./middlewares/log.js";
import { api } from "./middlewares/api.js";

const port = 3000;
const app = express();

app.use(log());

app.use("/api", api());

app.get("/", (req, res) => {
  res.send("Hello World...");
});

app.listen(port, () => {
  console.log(`Server started on port ${port}`);
});
