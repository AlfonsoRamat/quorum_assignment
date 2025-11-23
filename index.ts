import "dotenv/config";
import express from "express";
import userRouter from "./routes/users";
const app = express()

const port = process.env.PORT || 3000;

app.use("/users", userRouter);

app.listen(port, () => {
  console.log(`App listening on port ${port}`)
})
