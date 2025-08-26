const express = require("express")
const Job = require("../models/Job")
const { auth, authorize } = require("../middleware/auth")
const { validateJob } = require("../middleware/validation")

const router = express.Router()

// @route   GET /api/jobs
// @desc    Get all jobs with pagination and filtering
// @access  Public
router.get("/", async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page) || 1
    const limit = Number.parseInt(req.query.limit) || 10
    const skip = (page - 1) * limit

    // Build filter object
    const filter = { status: "active" }

    if (req.query.search) {
      filter.$or = [
        { title: { $regex: req.query.search, $options: "i" } },
        { description: { $regex: req.query.search, $options: "i" } },
        { company: { $regex: req.query.search, $options: "i" } },
      ]
    }

    if (req.query.location) {
      filter.location = { $regex: req.query.location, $options: "i" }
    }

    if (req.query.jobType) {
      filter.jobType = req.query.jobType
    }

    if (req.query.skills) {
      const skills = req.query.skills.split(",")
      filter.skills = { $in: skills }
    }

    const jobs = await Job.find(filter)
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const total = await Job.countDocuments(filter)

    res.json({
      jobs,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
      },
    })
  } catch (error) {
    console.error("Get jobs error:", error)
    res.status(500).json({ message: "Server error fetching jobs" })
  }
})

// @route   GET /api/jobs/:id
// @desc    Get single job by ID
// @access  Public
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate("createdBy", "name email")

    if (!job) {
      return res.status(404).json({ message: "Job not found" })
    }

    res.json({ job })
  } catch (error) {
    console.error("Get job error:", error)
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Job not found" })
    }
    res.status(500).json({ message: "Server error fetching job" })
  }
})

// @route   POST /api/jobs
// @desc    Create a new job
// @access  Private (Employer only)
router.post("/", auth, authorize("employer"), validateJob, async (req, res) => {
  try {
    const jobData = {
      ...req.body,
      createdBy: req.user.id,
    }

    const job = await Job.create(jobData)
    await job.populate("createdBy", "name email")

    res.status(201).json({
      message: "Job created successfully",
      job,
    })
  } catch (error) {
    console.error("Create job error:", error)
    res.status(500).json({ message: "Server error creating job" })
  }
})

// @route   PUT /api/jobs/:id
// @desc    Update a job
// @access  Private (Employer only - own jobs)
router.put("/:id", auth, authorize("employer"), validateJob, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)

    if (!job) {
      return res.status(404).json({ message: "Job not found" })
    }

    // Check if user owns the job
    if (job.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to update this job" })
    }

    const updatedJob = await Job.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    }).populate("createdBy", "name email")

    res.json({
      message: "Job updated successfully",
      job: updatedJob,
    })
  } catch (error) {
    console.error("Update job error:", error)
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Job not found" })
    }
    res.status(500).json({ message: "Server error updating job" })
  }
})

// @route   DELETE /api/jobs/:id
// @desc    Delete a job
// @access  Private (Employer only - own jobs)
router.delete("/:id", auth, authorize("employer"), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)

    if (!job) {
      return res.status(404).json({ message: "Job not found" })
    }

    // Check if user owns the job
    if (job.createdBy.toString() !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to delete this job" })
    }

    await Job.findByIdAndDelete(req.params.id)

    res.json({ message: "Job deleted successfully" })
  } catch (error) {
    console.error("Delete job error:", error)
    if (error.name === "CastError") {
      return res.status(404).json({ message: "Job not found" })
    }
    res.status(500).json({ message: "Server error deleting job" })
  }
})

// @route   GET /api/jobs/employer/my-jobs
// @desc    Get jobs created by the logged-in employer
// @access  Private (Employer only)
router.get("/employer/my-jobs", auth, authorize("employer"), async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page) || 1
    const limit = Number.parseInt(req.query.limit) || 10
    const skip = (page - 1) * limit

    const jobs = await Job.find({ createdBy: req.user.id }).sort({ createdAt: -1 }).skip(skip).limit(limit)

    const total = await Job.countDocuments({ createdBy: req.user.id })

    res.json({
      jobs,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
      },
    })
  } catch (error) {
    console.error("Get employer jobs error:", error)
    res.status(500).json({ message: "Server error fetching your jobs" })
  }
})

module.exports = router
