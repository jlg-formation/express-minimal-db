import express from "express";

const port = 3000;
const app = express();

app.use((req, res, next) => {
  const start = process.hrtime.bigint();

  res.on("finish", () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1e6;
    console.log(
      `LOG: ${req.method} ${req.url} -> ${res.statusCode} (${durationMs.toFixed(
        1
      )}ms)`
    );
  });

  next();
});

app.get("/", (req, res) => {
  res.send("Hello World...");
});

app.listen(port, () => {
  console.log(`Server started on port ${port}`);
});
