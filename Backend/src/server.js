import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";

const { MONGODB_URI, PORT = "3000" } = process.env;
if (!MONGODB_URI) {
  throw new Error("MONGODB_URI must be configured before starting the API");
}

await mongoose.connect(MONGODB_URI);
app.listen(Number(PORT), () => {
  console.log(`Event ticket booking API listening on port ${PORT}`);
});
