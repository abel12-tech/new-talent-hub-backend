const mongoose = require("mongoose")
const User = require("../models/User")
const Job = require("../models/Job")
require("dotenv").config()

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    console.log("Connected to MongoDB")

    // Clear existing data
    await User.deleteMany({})
    await Job.deleteMany({})

    const admin = await User.create({
      name: "Admin User",
      email: "admin@talenthub.com",
      password: "admin123",
      role: "admin",
      profile: {
        bio: "Platform administrator",
      },
    })

    // Create sample users
    const employer = await User.create({
      name: "Tech Corp HR",
      email: "hr@techcorp.com",
      password: "password123",
      role: "employer",
      profile: {
        companyName: "Tech Corp",
        companyWebsite: "https://techcorp.com",
        industry: "Technology",
        companyDescription: "Leading technology company specializing in web development and cloud solutions.",
      },
    })

    const applicant = await User.create({
      name: "John Developer",
      email: "john@example.com",
      password: "password123",
      role: "applicant",
      profile: {
        bio: "Full-stack developer with 3 years experience",
        skills: ["JavaScript", "React", "Node.js", "MongoDB"],
        experience: "3 years",
      },
    })

    // Create sample jobs
    const jobs = [
      {
        title: "Senior React Developer",
        description: "We are looking for an experienced React developer to join our team...",
        company: "Tech Corp",
        location: "San Francisco, CA",
        salary: { min: 80000, max: 120000, currency: "USD" },
        jobType: "full-time",
        skills: ["React", "JavaScript", "TypeScript", "Node.js"],
        requirements: ["3+ years React experience", "Bachelor's degree preferred"],
        benefits: ["Health insurance", "401k", "Remote work options"],
        createdBy: employer._id,
      },
      {
        title: "Full Stack Developer",
        description: "Join our startup as a full-stack developer working on cutting-edge projects...",
        company: "StartupXYZ",
        location: "New York, NY",
        salary: { min: 70000, max: 100000, currency: "USD" },
        jobType: "full-time",
        skills: ["JavaScript", "React", "Node.js", "MongoDB"],
        requirements: ["2+ years experience", "Strong problem-solving skills"],
        benefits: ["Equity", "Flexible hours", "Learning budget"],
        createdBy: employer._id,
      },
    ]

    await Job.insertMany(jobs)

    console.log("Sample data created successfully!")
    console.log("Admin login: admin@talenthub.com / admin123")
    console.log("Employer login: hr@techcorp.com / password123")
    console.log("Applicant login: john@example.com / password123")

    process.exit(0)
  } catch (error) {
    console.error("Error seeding data:", error)
    process.exit(1)
  }
}

if (require.main === module) {
  seedData()
}

module.exports = seedData
