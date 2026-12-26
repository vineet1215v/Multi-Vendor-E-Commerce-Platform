import dotenv from "dotenv";
import connectDB from "../config/database.js";
import { syncExternalProducts } from "../services/externalCatalogService.js";

dotenv.config();

const limit = Number(process.argv[2] || 60);

async function run() {
  await connectDB();
  const result = await syncExternalProducts({ limit });
  console.log("External catalog sync complete:", result);
  process.exit(0);
}

run().catch((err) => {
  console.error("External catalog sync failed:", err.message);
  process.exit(1);
});
