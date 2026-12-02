import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, "../.env") });

import mongoose from "mongoose";
import { seedDemoProjects } from "../modules/dev/dev.service.js";

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("❌ MONGODB_URI is missing from server/.env");
    process.exit(1);
  }

  console.log("Connecting to MongoDB...");
  await mongoose.connect(uri);
  console.log("Connected to MongoDB successfully.\n");

  try {
    console.log("Seeding student profiles...");
    const { created } = await seedDemoProjects({ log: console.log });

    console.log(`\n========================================`);
    console.log(`🎉 SUCCESS! ${created.length} campus projects seeded.`);
    console.log(`- 5 realistic student profiles created`);
    console.log(`- Varied roles, categories, stages & deadlines`);
    console.log(`- Ready to demonstrate to teachers and evaluators`);
    console.log(`========================================\n`);
  } catch (err) {
    if (
      err.name === "MongooseServerSelectionError" ||
      err.message?.includes("SSL alert") ||
      err.message?.includes("whitelist")
    ) {
      console.error("\n❌ MONGODB ATLAS NETWORK ACCESS BLOCKED THIS CONNECTION");
      console.error(
        "MongoDB Atlas requires your current IP address to be whitelisted:"
      );
      console.error("1. Go to https://cloud.mongodb.com and open your Cluster");
      console.error("2. Under 'Security' in the left sidebar, click 'Network Access'");
      console.error(
        "3. Click 'Add IP Address' -> Select 'Allow Access from Anywhere' (0.0.0.0/0) or 'Add Current IP Address'"
      );
      console.error(
        "4. Wait 1 minute for Atlas to update, then re-run: npm run seed\n"
      );
    } else {
      console.error("❌ Error while seeding database:", err);
    }
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB connection closed.");
    process.exit(0);
  }
}

seed();
