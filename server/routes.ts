import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated, requireRole, hashPassword, comparePassword } from "./auth";
import { z } from "zod";
import { 
  insertCollegeSchema, 
  insertCourseSchema, 
  insertApplicationSchema,
  insertReferralSchema,
  insertCourseMaterialSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  setupAuth(app);

  // Auth validation schemas
  const loginSchema = z.object({
    username: z.string().min(1, "Username is required"),
    password: z.string().min(1, "Password is required"),
  });

  const registerSchema = z.object({
    username: z.string().min(3, "Username must be at least 3 characters"),
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    role: z.enum(["student", "college", "admin"]).default("student"),
  });

  // Auth routes
  app.post('/api/auth/register', async (req, res) => {
    try {
      const validatedData = registerSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(validatedData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(validatedData.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }

      // Hash password and create user
      const hashedPassword = await hashPassword(validatedData.password);
      const newUser = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });

      // Create session
      req.session.userId = newUser.id;

      // Return user without password
      const { password, ...userWithoutPassword } = newUser;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      console.error("Registration error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Registration failed" });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const validatedData = loginSchema.parse(req.body);
      
      // Find user by username
      const user = await storage.getUserByUsername(validatedData.username);
      if (!user) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      // Check password
      const isValid = await comparePassword(validatedData.password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid username or password" });
      }

      // Create session
      req.session.userId = user.id;

      // Return user without password
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Login error:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: error.errors[0].message });
      }
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.post('/api/auth/logout', (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get('/api/auth/user', isAuthenticated, async (req, res) => {
    try {
      if (!req.user) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      
      // Return user without password
      const { password, ...userWithoutPassword } = req.user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // College routes
  app.get('/api/colleges', async (req, res) => {
    try {
      const { search, state, city, approved } = req.query;
      const colleges = await storage.getColleges({
        search: search as string,
        state: state as string,
        city: city as string,
        isApproved: approved === 'true',
      });
      res.json(colleges);
    } catch (error) {
      console.error("Error fetching colleges:", error);
      res.status(500).json({ message: "Failed to fetch colleges" });
    }
  });

  app.get('/api/colleges/owner', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const college = await storage.getCollegeByOwner(userId);
      if (!college) {
        return res.status(404).json({ message: "College not found" });
      }
      res.json(college);
    } catch (error) {
      console.error("Error fetching college:", error);
      res.status(500).json({ message: "Failed to fetch college" });
    }
  });

  app.get('/api/colleges/:id', async (req, res) => {
    try {
      const college = await storage.getCollege(req.params.id);
      if (!college) {
        return res.status(404).json({ message: "College not found" });
      }
      res.json(college);
    } catch (error) {
      console.error("Error fetching college:", error);
      res.status(500).json({ message: "Failed to fetch college" });
    }
  });

  app.get('/api/colleges/owner/:ownerId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      if (userId !== req.params.ownerId) {
        return res.status(403).json({ message: "Not authorized" });
      }
      
      const college = await storage.getCollegeByOwner(userId);
      if (!college) {
        return res.status(404).json({ message: "College not found" });
      }
      res.json(college);
    } catch (error) {
      console.error("Error fetching college by owner:", error);
      res.status(500).json({ message: "Failed to fetch college" });
    }
  });

  app.post('/api/colleges', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const collegeData = insertCollegeSchema.parse({
        ...req.body,
        ownerId: userId,
      });
      
      const college = await storage.createCollege(collegeData);
      res.status(201).json(college);
    } catch (error) {
      console.error("Error creating college:", error);
      res.status(500).json({ message: "Failed to create college" });
    }
  });

  app.patch('/api/colleges/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const college = await storage.getCollege(req.params.id);
      
      if (!college) {
        return res.status(404).json({ message: "College not found" });
      }

      const user = await storage.getUser(userId);
      if (user?.role !== 'admin' && college.ownerId !== userId) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const updatedCollege = await storage.updateCollege(req.params.id, req.body);
      res.json(updatedCollege);
    } catch (error) {
      console.error("Error updating college:", error);
      res.status(500).json({ message: "Failed to update college" });
    }
  });

  // Course routes
  app.get('/api/colleges/:collegeId/courses', async (req, res) => {
    try {
      const courses = await storage.getCoursesByCollege(req.params.collegeId);
      res.json(courses);
    } catch (error) {
      console.error("Error fetching courses:", error);
      res.status(500).json({ message: "Failed to fetch courses" });
    }
  });

  app.post('/api/colleges/:collegeId/courses', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const college = await storage.getCollege(req.params.collegeId);
      
      if (!college || college.ownerId !== userId) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const courseData = insertCourseSchema.parse({
        ...req.body,
        collegeId: req.params.collegeId,
      });
      
      const course = await storage.createCourse(courseData);
      res.status(201).json(course);
    } catch (error) {
      console.error("Error creating course:", error);
      res.status(500).json({ message: "Failed to create course" });
    }
  });

  // Application routes
  app.get('/api/applications/student', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const applications = await storage.getApplicationsByStudent(userId);
      res.json(applications);
    } catch (error) {
      console.error("Error fetching student applications:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  app.get('/api/applications/college', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const college = await storage.getCollegeByOwner(userId);
      
      if (!college) {
        return res.status(403).json({ message: "College not found" });
      }

      const applications = await storage.getApplicationsByCollege(college.id);
      res.json(applications);
    } catch (error) {
      console.error("Error fetching college applications:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  app.get('/api/applications/college/:collegeId', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const college = await storage.getCollege(req.params.collegeId);
      
      if (!college || college.ownerId !== userId) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const applications = await storage.getApplicationsByCollege(req.params.collegeId);
      res.json(applications);
    } catch (error) {
      console.error("Error fetching college applications:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  app.post('/api/applications', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      
      if (user?.role !== 'student') {
        return res.status(403).json({ message: "Only students can apply" });
      }

      const applicationData = insertApplicationSchema.parse({
        ...req.body,
        studentId: userId,
      });
      
      const application = await storage.createApplication(applicationData);
      res.status(201).json(application);
    } catch (error) {
      console.error("Error creating application:", error);
      res.status(500).json({ message: "Failed to create application" });
    }
  });

  app.patch('/api/applications/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      
      if (user?.role !== 'college' && user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized" });
      }

      const updatedApplication = await storage.updateApplication(req.params.id, req.body);
      res.json(updatedApplication);
    } catch (error) {
      console.error("Error updating application:", error);
      res.status(500).json({ message: "Failed to update application" });
    }
  });

  // Referral routes
  app.get('/api/referrals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const referrals = await storage.getReferralsByUser(userId);
      res.json(referrals);
    } catch (error) {
      console.error("Error fetching referrals:", error);
      res.status(500).json({ message: "Failed to fetch referrals" });
    }
  });

  app.post('/api/referrals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      
      if (user?.role !== 'student') {
        return res.status(403).json({ message: "Only students can make referrals" });
      }

      const referralData = insertReferralSchema.parse({
        ...req.body,
        referrerId: userId,
      });
      
      const referral = await storage.createReferral(referralData);
      res.status(201).json(referral);
    } catch (error) {
      console.error("Error creating referral:", error);
      res.status(500).json({ message: "Failed to create referral" });
    }
  });

  // Course material routes
  app.get('/api/materials', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const college = await storage.getCollegeByOwner(userId);
      
      if (!college) {
        return res.status(403).json({ message: "College not found" });
      }

      const materials = await storage.getMaterialsByCollege(college.id);
      res.json(materials);
    } catch (error) {
      console.error("Error fetching materials:", error);
      res.status(500).json({ message: "Failed to fetch materials" });
    }
  });

  app.get('/api/colleges/:collegeId/materials', async (req, res) => {
    try {
      const materials = await storage.getMaterialsByCollege(req.params.collegeId);
      res.json(materials);
    } catch (error) {
      console.error("Error fetching materials:", error);
      res.status(500).json({ message: "Failed to fetch materials" });
    }
  });

  app.post('/api/colleges/:collegeId/materials', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const college = await storage.getCollege(req.params.collegeId);
      
      if (!college || college.ownerId !== userId) {
        return res.status(403).json({ message: "Not authorized" });
      }

      const materialData = insertCourseMaterialSchema.parse({
        ...req.body,
        collegeId: req.params.collegeId,
      });
      
      const material = await storage.createCourseMaterial(materialData);
      res.status(201).json(material);
    } catch (error) {
      console.error("Error creating material:", error);
      res.status(500).json({ message: "Failed to create material" });
    }
  });



  // Admin routes
  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized" });
      }

      const stats = await storage.getAdminStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch admin stats" });
    }
  });

  app.get('/api/admin/users', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized" });
      }

      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.post('/api/admin/users', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized" });
      }

      const userData = registerSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(userData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(userData.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }

      // Hash password and create user
      const hashedPassword = await hashPassword(userData.password);
      const newUser = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });
      
      // Remove password from response
      const { password, ...userResponse } = newUser;
      res.status(201).json(userResponse);
    } catch (error) {
      console.error("Error creating user:", error);
      res.status(500).json({ message: "Failed to create user" });
    }
  });

  app.delete('/api/admin/users/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized" });
      }

      await storage.deleteUser(req.params.userId);
      res.json({ message: "User deleted successfully" });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({ message: "Failed to delete user" });
    }
  });

  app.post('/api/admin/colleges', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized" });
      }

      const collegeData = insertCollegeSchema.parse({
        ...req.body,
        ownerId: user.id,
        isApproved: true, // Admin-created colleges are auto-approved
      });
      
      const college = await storage.createCollege(collegeData);
      res.status(201).json(college);
    } catch (error) {
      console.error("Error creating college:", error);
      res.status(500).json({ message: "Failed to create college" });
    }
  });

  app.delete('/api/admin/colleges/:collegeId', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized" });
      }

      await storage.deleteCollege(req.params.collegeId);
      res.json({ message: "College deleted successfully" });
    } catch (error) {
      console.error("Error deleting college:", error);
      res.status(500).json({ message: "Failed to delete college" });
    }
  });

  app.patch('/api/admin/colleges/:collegeId/approve', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized" });
      }

      const college = await storage.updateCollege(req.params.collegeId, { isApproved: true });
      res.json(college);
    } catch (error) {
      console.error("Error approving college:", error);
      res.status(500).json({ message: "Failed to approve college" });
    }
  });

  app.get('/api/admin/colleges/pending', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized" });
      }

      const colleges = await storage.getColleges({ isApproved: false });
      res.json(colleges);
    } catch (error) {
      console.error("Error fetching pending colleges:", error);
      res.status(500).json({ message: "Failed to fetch pending colleges" });
    }
  });

  app.get('/api/admin/referrals/pending', isAuthenticated, async (req: any, res) => {
    try {
      const user = req.user;
      
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized" });
      }

      const referrals = await storage.getReferrals({ status: 'pending' });
      res.json(referrals);
    } catch (error) {
      console.error("Error fetching pending referrals:", error);
      res.status(500).json({ message: "Failed to fetch pending referrals" });
    }
  });

  app.patch('/api/admin/referrals/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.id;
      const user = await storage.getUser(userId);
      
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Not authorized" });
      }

      const updatedReferral = await storage.updateReferral(req.params.id, req.body);
      res.json(updatedReferral);
    } catch (error) {
      console.error("Error updating referral:", error);
      res.status(500).json({ message: "Failed to update referral" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
