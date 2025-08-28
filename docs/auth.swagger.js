/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication endpoints
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - password
 *       properties:
 *         id:
 *           type: string
 *           description: Auto-generated MongoDB ObjectId
 *         name:
 *           type: string
 *           example: John Doe
 *         email:
 *           type: string
 *           example: john@example.com
 *         password:
 *           type: string
 *           example: mysecurepassword
 *         role:
 *           type: string
 *           enum: [applicant, employer, admin]
 *           example: applicant
 *         profile:
 *           type: object
 *           properties:
 *             bio:
 *               type: string
 *               example: Passionate software engineer
 *             skills:
 *               type: array
 *               items:
 *                 type: string
 *               example: ["JavaScript", "React", "Node.js"]
 *             experience:
 *               type: string
 *               example: 5 years in full-stack development
 *             resume:
 *               type: string
 *               example: https://example.com/resume.pdf
 *             companyName:
 *               type: string
 *               example: Tech Solutions Inc
 *             website:
 *               type: string
 *               example: https://techsolutions.com
 *             location:
 *               type: string
 *               example: New York, USA
 *             industry:
 *               type: string
 *               example: Information Technology
 *             companySize:
 *               type: string
 *               example: 100-500 employees
 *             description:
 *               type: string
 *               example: Leading software development firm
 *             foundedYear:
 *               type: integer
 *               example: 2010
 *       example:
 *         name: John Doe
 *         email: john@example.com
 *         password: password123
 *         role: applicant
 *         profile:
 *           bio: Passionate software engineer
 *           skills: ["JavaScript", "React", "Node.js"]
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/User'
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Invalid input
 */

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: User login
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 example: password123
 *     responses:
 *       200:
 *         description: Successful login
 *       401:
 *         description: Unauthorized - Invalid credentials
 */
