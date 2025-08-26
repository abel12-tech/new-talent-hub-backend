const mongoose = require("mongoose")
const User = require("../models/User")
const Job = require("../models/Job")
const Application = require("../models/Application")
require("dotenv").config()

const initDatabase = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI)
    console.log("✅ Connected to MongoDB")

    // Create indexes for better performance
    await User.createIndexes()
    await Job.createIndexes()
    await Application.createIndexes()

    console.log("✅ Database indexes created")
    console.log("📊 Collections initialized:")
    console.log("   - users (with authentication & profiles)")
    console.log("   - jobs (with employer relationships)")
    console.log("   - applications (with status tracking)")

    process.exit(0)
  } catch (error) {
    console.error("❌ Database initialization failed:", error.message)
    process.exit(1)
  }
}

initDatabase()
