import app from "./index.js";

const port = Number(process.env.PORT ?? 4000);
app.listen(port, (err) => {
  if (err) throw err;
  console.log(`API running at http://localhost:${port}`);
});
