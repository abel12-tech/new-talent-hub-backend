/**
 * @swagger
 * tags:
 *   name: Jobs
 *   description: Job management
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Job:
 *       type: object
 *       required:
 *         - title
 *         - description
 *         - company
 *         - location
 *         - createdBy
 *       properties:
 *         id:
 *           type: string
 *           description: Auto-generated MongoDB ObjectId
 *         title:
 *           type: string
 *           example: Full Stack Developer
 *         description:
 *           type: string
 *           example: We are looking for a full stack developer with experience in React and Node.js
 *         company:
 *           type: string
 *           example: Tech Solutions Inc
 *         location:
 *           type: string
 *           example: Remote
 *         salary:
 *           type: object
 *           properties:
 *             min:
 *               type: number
 *               example: 50000
 *             max:
 *               type: number
 *               example: 80000
 *             currency:
 *               type: string
 *               example: USD
 *         jobType:
 *           type: string
 *           enum: [full-time, part-time, contract, internship]
 *           example: full-time
 *         skills:
 *           type: array
 *           items:
 *             type: string
 *           example: ["JavaScript", "React", "Node.js"]
 *         requirements:
 *           type: array
 *           items:
 *             type: string
 *           example: ["3+ years experience", "Bachelor’s degree in Computer Science"]
 *         benefits:
 *           type: array
 *           items:
 *             type: string
 *           example: ["Health insurance", "Paid leave"]
 *         createdBy:
 *           type: string
 *           description: Reference to User (Employer/Admin)
 *           example: 64ac1234567abcde09876543
 *         status:
 *           type: string
 *           enum: [active, closed, draft]
 *           example: active
 *         applicationCount:
 *           type: number
 *           example: 12
 *       example:
 *         title: Frontend Developer
 *         description: Build modern web apps using React
 *         company: CodeWorks Ltd
 *         location: San Francisco, CA
 *         salary:
 *           min: 60000
 *           max: 90000
 *           currency: USD
 *         jobType: full-time
 *         skills: ["React", "JavaScript", "CSS"]
 *         requirements: ["2+ years frontend experience"]
 *         benefits: ["Remote work", "Gym membership"]
 *         createdBy: 64ac1234567abcde09876543
 *         status: active
 */

/**
 * @swagger
 * /api/jobs:
 *   get:
 *     summary: Get all jobs
 *     tags: [Jobs]
 *     responses:
 *       200:
 *         description: List of jobs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Job'
 */

/**
 * @swagger
 * /api/jobs/{id}:
 *   get:
 *     summary: Get job by ID
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Job ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Job details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Job'
 *       404:
 *         description: Job not found
 */

/**
 * @swagger
 * /api/jobs:
 *   post:
 *     summary: Create a new job
 *     tags: [Jobs]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Job'
 *     responses:
 *       201:
 *         description: Job created successfully
 *       400:
 *         description: Invalid data
 */

/**
 * @swagger
 * /api/jobs/{id}:
 *   put:
 *     summary: Update job by ID
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Job ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Job'
 *     responses:
 *       200:
 *         description: Job updated successfully
 *       404:
 *         description: Job not found
 */

/**
 * @swagger
 * /api/jobs/{id}:
 *   delete:
 *     summary: Delete job by ID
 *     tags: [Jobs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: Job ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Job deleted successfully
 *       404:
 *         description: Job not found
 */
