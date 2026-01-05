import express from "express";
import crackRouter from "./routes/crack";
import cors from "cors";

const app = express();

app.use(express.json());
app.use(cors());
app.use("/crack", crackRouter);

app.listen(3001, () => {
  console.log("Backend running on http://localhost:3001");
});
