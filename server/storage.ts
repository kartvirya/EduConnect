import {
  users,
  colleges,
  courses,
  applications,
  referrals,
  courseMaterials,
  type User,
  type InsertUser,
  type College,
  type InsertCollege,
  type Course,
  type InsertCourse,
  type Application,
  type InsertApplication,
  type Referral,
  type InsertReferral,
  type CourseMaterial,
  type InsertCourseMaterial,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, like, ilike, desc, count, sql } from "drizzle-orm";
import { sampleUsers, sampleColleges, sampleCourses } from "./sampleData";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // College operations
  getColleges(filters?: {
    search?: string;
    state?: string;
    city?: string;
    isApproved?: boolean;
  }): Promise<College[]>;
  getCollege(id: string): Promise<College | undefined>;
  getCollegeByOwner(ownerId: string): Promise<College | undefined>;
  createCollege(college: InsertCollege): Promise<College>;
  updateCollege(id: string, updates: Partial<College>): Promise<College>;
  
  // Course operations
  getCoursesByCollege(collegeId: string): Promise<Course[]>;
  createCourse(course: InsertCourse): Promise<Course>;
  
  // Application operations
  getApplicationsByStudent(studentId: string): Promise<Application[]>;
  getApplicationsByCollege(collegeId: string): Promise<Application[]>;
  createApplication(application: InsertApplication): Promise<Application>;
  updateApplication(id: string, updates: Partial<Application>): Promise<Application>;
  
  // Referral operations
  getReferralsByUser(userId: string): Promise<Referral[]>;
  createReferral(referral: InsertReferral): Promise<Referral>;
  
  // Course material operations
  getMaterialsByCollege(collegeId: string): Promise<CourseMaterial[]>;
  createCourseMaterial(material: InsertCourseMaterial): Promise<CourseMaterial>;
  
  // Admin operations
  getAdminStats(): Promise<{
    totalColleges: number;
    totalStudents: number;
    totalReferrals: number;
    totalRevenue: string;
  }>;
  getReferrals(filters?: { status?: string }): Promise<Referral[]>;
  updateReferral(id: string, updates: Partial<Referral>): Promise<Referral>;
  
  // Data seeding
  seedDatabase(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(userData: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(userData).returning();
    return user;
  }

  // College operations
  async getColleges(filters?: {
    search?: string;
    state?: string;
    city?: string;
    isApproved?: boolean;
  }): Promise<College[]> {
    const conditions = [];

    if (filters?.isApproved !== undefined) {
      conditions.push(eq(colleges.isApproved, filters.isApproved));
    }

    if (filters?.search) {
      conditions.push(
        sql`${colleges.name} ILIKE ${`%${filters.search}%`} OR ${colleges.description} ILIKE ${`%${filters.search}%`}`
      );
    }

    if (filters?.state) {
      conditions.push(eq(colleges.state, filters.state));
    }

    if (filters?.city) {
      conditions.push(eq(colleges.city, filters.city));
    }

    if (conditions.length > 0) {
      return await db.select().from(colleges).where(and(...conditions)).orderBy(desc(colleges.rating));
    }

    return await db.select().from(colleges).orderBy(desc(colleges.rating));
  }

  async getCollege(id: string): Promise<College | undefined> {
    const [college] = await db.select().from(colleges).where(eq(colleges.id, id));
    return college;
  }

  async getCollegeByOwner(ownerId: string): Promise<College | undefined> {
    const [college] = await db.select().from(colleges).where(eq(colleges.ownerId, ownerId));
    return college;
  }

  async createCollege(college: InsertCollege): Promise<College> {
    const [newCollege] = await db.insert(colleges).values(college).returning();
    return newCollege;
  }

  async updateCollege(id: string, updates: Partial<College>): Promise<College> {
    const [updatedCollege] = await db
      .update(colleges)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(colleges.id, id))
      .returning();
    return updatedCollege;
  }

  // Course operations
  async getCoursesByCollege(collegeId: string): Promise<Course[]> {
    return await db
      .select()
      .from(courses)
      .where(and(eq(courses.collegeId, collegeId), eq(courses.isActive, true)));
  }

  async createCourse(course: InsertCourse): Promise<Course> {
    const [newCourse] = await db.insert(courses).values(course).returning();
    return newCourse;
  }

  // Application operations
  async getApplicationsByStudent(studentId: string): Promise<Application[]> {
    return await db
      .select()
      .from(applications)
      .where(eq(applications.studentId, studentId))
      .orderBy(desc(applications.appliedAt));
  }

  async getApplicationsByCollege(collegeId: string): Promise<Application[]> {
    return await db
      .select()
      .from(applications)
      .where(eq(applications.collegeId, collegeId))
      .orderBy(desc(applications.appliedAt));
  }

  async createApplication(application: InsertApplication): Promise<Application> {
    const [newApplication] = await db.insert(applications).values(application).returning();
    return newApplication;
  }

  async updateApplication(id: string, updates: Partial<Application>): Promise<Application> {
    const [updatedApplication] = await db
      .update(applications)
      .set(updates)
      .where(eq(applications.id, id))
      .returning();
    return updatedApplication;
  }

  // Referral operations
  async getReferralsByUser(userId: string): Promise<Referral[]> {
    return await db
      .select()
      .from(referrals)
      .where(eq(referrals.referrerId, userId))
      .orderBy(desc(referrals.createdAt));
  }

  async createReferral(referral: InsertReferral): Promise<Referral> {
    const [newReferral] = await db.insert(referrals).values(referral).returning();
    return newReferral;
  }

  // Course material operations
  async getMaterialsByCollege(collegeId: string): Promise<CourseMaterial[]> {
    return await db
      .select()
      .from(courseMaterials)
      .where(eq(courseMaterials.collegeId, collegeId))
      .orderBy(desc(courseMaterials.uploadedAt));
  }

  async createCourseMaterial(material: InsertCourseMaterial): Promise<CourseMaterial> {
    const [newMaterial] = await db.insert(courseMaterials).values(material).returning();
    return newMaterial;
  }

  // Admin operations
  async getPendingColleges(): Promise<College[]> {
    return await db
      .select()
      .from(colleges)
      .where(eq(colleges.isApproved, false))
      .orderBy(desc(colleges.createdAt));
  }

  async getPendingReferrals(): Promise<Referral[]> {
    return await db
      .select()
      .from(referrals)
      .where(eq(referrals.status, 'pending'))
      .orderBy(desc(referrals.createdAt));
  }

  async getAdminStats(): Promise<{
    totalUsers: number;
    totalColleges: number;
    totalApplications: number;
    totalReferrals: number;
    studentCount: number;
    collegeCount: number;
    adminCount: number;
    approvedColleges: number;
    activeReferrals: number;
  }> {
    const [totalUsers] = await db.select({ count: count() }).from(users);
    const [totalColleges] = await db.select({ count: count() }).from(colleges);
    const [totalApplications] = await db.select({ count: count() }).from(applications);
    const [totalReferrals] = await db.select({ count: count() }).from(referrals);
    const [studentCount] = await db.select({ count: count() }).from(users).where(eq(users.role, 'student'));
    const [collegeCount] = await db.select({ count: count() }).from(users).where(eq(users.role, 'college'));
    const [adminCount] = await db.select({ count: count() }).from(users).where(eq(users.role, 'admin'));
    const [approvedColleges] = await db.select({ count: count() }).from(colleges).where(eq(colleges.isApproved, true));
    const [activeReferrals] = await db.select({ count: count() }).from(referrals).where(eq(referrals.status, 'active'));
    
    return {
      totalUsers: totalUsers.count,
      totalColleges: totalColleges.count,
      totalApplications: totalApplications.count,
      totalReferrals: totalReferrals.count,
      studentCount: studentCount.count,
      collegeCount: collegeCount.count,
      adminCount: adminCount.count,
      approvedColleges: approvedColleges.count,
      activeReferrals: activeReferrals.count,
    };
  }

  async getReferrals(filters?: { status?: string }): Promise<Referral[]> {
    if (filters?.status) {
      return await db
        .select()
        .from(referrals)
        .where(eq(referrals.status, filters.status as any))
        .orderBy(desc(referrals.createdAt));
    }
    
    return await db
      .select()
      .from(referrals)
      .orderBy(desc(referrals.createdAt));
  }

  async updateReferral(id: string, updates: Partial<Referral>): Promise<Referral> {
    const [updatedReferral] = await db
      .update(referrals)
      .set(updates)
      .where(eq(referrals.id, id))
      .returning();
    
    return updatedReferral;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async deleteCollege(id: string): Promise<void> {
    await db.delete(colleges).where(eq(colleges.id, id));
  }

  async updateCollege(id: string, updates: Partial<College>): Promise<College> {
    const [updatedCollege] = await db
      .update(colleges)
      .set(updates)
      .where(eq(colleges.id, id))
      .returning();
    
    return updatedCollege;
  }

  async seedDatabase(): Promise<void> {
    try {
      console.log('Seeding database with sample data...');
      
      // Create demo users
      const { createSampleUsers } = await import('./sample-auth-data');
      const sampleUsers = await createSampleUsers();
      
      for (const userData of sampleUsers) {
        try {
          await this.createUser(userData);
          console.log(`Created demo user: ${userData.username}`);
        } catch (error) {
          console.log(`Demo user ${userData.username} already exists or error occurred`);
        }
      }
      
      // Seed colleges
      for (const collegeData of sampleColleges) {
        try {
          await db.insert(colleges).values(collegeData).onConflictDoNothing();
        } catch (error) {
          console.warn(`College ${collegeData.name} already exists or error occurred:`, error);
        }
      }
      
      // Seed courses
      for (const courseData of sampleCourses) {
        try {
          await db.insert(courses).values(courseData).onConflictDoNothing();
        } catch (error) {
          console.warn(`Course ${courseData.name} already exists or error occurred:`, error);
        }
      }
      
      console.log('Database seeding completed successfully!');
    } catch (error) {
      console.error('Error seeding database:', error);
    }
  }
}

export const storage = new DatabaseStorage();

// Initialize database with sample data on startup
(async () => {
  try {
    await storage.seedDatabase();
  } catch (error) {
    console.error('Failed to seed database:', error);
  }
})();
