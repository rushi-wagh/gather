import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./utils/db.js";

const { PORT } = process.env;
if (!PORT) {
  throw new Error("PORT must be configured before starting the API");
}

await connectDB();
app.listen(Number(PORT), () => {
  console.log(`Server listening on port ${PORT}`);
});
