import "dotenv/config";
import express from "express";
import userRouter from "./routes/users";
import roleRouter from "./routes/roles";
import permissionRouter from "./routes/permissions";
const app = express()

const port = process.env.PORT || 3000;

// Middleware to parse JSON
app.use(express.json());

app.use("/users", userRouter);
app.use("/roles", roleRouter);
app.use("/permissions", permissionRouter);

app.listen(port, () => {
  console.log(`App listening on port ${port}`)
})
