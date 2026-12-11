import assert from "node:assert/strict";
import test from "node:test";
import { connectDB } from "../src/utils/db.js";

test("requires a MongoDB connection URI", async () => {
  await assert.rejects(
    connectDB(""),
    { message: "MONGODB_URI must be configured before starting the API" },
  );
});
