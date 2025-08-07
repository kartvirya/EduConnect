import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertCollegeSchema, 
  insertCourseSchema, 
  insertApplicationSchema,
  insertReferralSchema,
  insertCourseMaterialSchema 
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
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
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
      const applications = await storage.getApplicationsByStudent(userId);
      res.json(applications);
    } catch (error) {
      console.error("Error fetching student applications:", error);
      res.status(500).json({ message: "Failed to fetch applications" });
    }
  });

  app.get('/api/applications/college', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
      const referrals = await storage.getReferralsByUser(userId);
      res.json(referrals);
    } catch (error) {
      console.error("Error fetching referrals:", error);
      res.status(500).json({ message: "Failed to fetch referrals" });
    }
  });

  app.post('/api/referrals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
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
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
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

  app.get('/api/admin/colleges/pending', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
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
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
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
      const userId = req.user.claims.sub;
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
