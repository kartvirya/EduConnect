import type { InsertCollege, InsertCourse, UpsertUser } from "@shared/schema";

export const sampleUsers: UpsertUser[] = [
  {
    id: "admin-001",
    email: "admin@educonnect.com",
    firstName: "System",
    lastName: "Admin", 
    role: "admin",
  },
  {
    id: "college-001",
    email: "admin@iitmumbai.edu",
    firstName: "IIT Mumbai",
    lastName: "Admin",
    role: "college",
  },
  {
    id: "college-002",
    email: "admin@iisc.edu",
    firstName: "IISc",
    lastName: "Admin",
    role: "college",
  },
  {
    id: "college-003",
    email: "admin@du.edu",
    firstName: "Delhi University",
    lastName: "Admin",
    role: "college",
  },
  {
    id: "college-004",
    email: "admin@annauniv.edu",
    firstName: "Anna University",
    lastName: "Admin",
    role: "college",
  },
  {
    id: "college-005",
    email: "admin@iitd.edu",
    firstName: "IIT Delhi",
    lastName: "Admin",
    role: "college",
  },
  {
    id: "college-006",
    email: "admin@iitk.edu",
    firstName: "IIT Kanpur",
    lastName: "Admin",
    role: "college",
  },
  {
    id: "college-007",
    email: "admin@nit.edu",
    firstName: "NIT Trichy",
    lastName: "Admin",
    role: "college",
  },
  {
    id: "college-008",
    email: "admin@iitkgp.edu",
    firstName: "IIT Kanpur",
    lastName: "Admin",
    role: "college",
  },
  {
    id: "college-009",
    email: "admin@manipal.edu",
    firstName: "Manipal",
    lastName: "Admin",
    role: "college",
  },
  {
    id: "college-010",
    email: "admin@bits.edu",
    firstName: "BITS Pilani",
    lastName: "Admin",
    role: "college",
  },
  {
    id: "student-001", 
    email: "student@example.com",
    firstName: "John",
    lastName: "Doe",
    role: "student",
  }
];

export const sampleColleges: InsertCollege[] = [
  {
    id: "college-001",
    name: "Indian Institute of Technology Bombay",
    city: "Mumbai",
    state: "Maharashtra",
    location: "Powai, Mumbai, Maharashtra",
    description: "Premier engineering institute offering cutting-edge research and education in technology and sciences.",
    website: "https://www.iitb.ac.in",
    established: 1958,
    totalStudents: 12000,
    isApproved: true,
    commissionRate: "2.5",
    ownerId: "college-001"
  },
  {
    id: "college-002", 
    name: "Indian Institute of Science Bangalore",
    city: "Bangalore",
    state: "Karnataka",
    location: "C.V. Raman Avenue, Bangalore, Karnataka",
    description: "Leading research institute in science and engineering with world-class faculty and facilities.",
    website: "https://www.iisc.ac.in",
    established: 1909,
    totalStudents: 4500,
    isApproved: true,
    commissionRate: "3.0",
    ownerId: "college-002"
  },
  {
    id: "college-003",
    name: "Delhi University",
    city: "Delhi",
    state: "Delhi", 
    location: "University Enclave, Delhi",
    description: "One of India's premier universities offering diverse undergraduate and postgraduate programs.",
    website: "https://www.du.ac.in",
    established: 1922,
    totalStudents: 300000,
    isApproved: true,
    commissionRate: "1.8",
    ownerId: "college-003"
  },
  {
    id: "college-004",
    name: "Anna University Chennai",
    city: "Chennai", 
    state: "Tamil Nadu",
    location: "Sardar Patel Road, Guindy, Chennai",
    description: "Technical university specializing in engineering, technology, and applied sciences.",
    website: "https://www.annauniv.edu",
    established: 1978,
    totalStudents: 45000,
    isApproved: true,
    commissionRate: "2.2",
    ownerId: "college-004"
  },
  {
    id: "college-005",
    name: "Indian Institute of Technology Delhi",
    city: "Delhi",
    state: "Delhi",
    location: "Hauz Khas, New Delhi",
    description: "Top-tier engineering institute known for innovation and excellence in technical education.", 
    website: "https://www.iitd.ac.in",
    established: 1961,
    totalStudents: 8500,
    isApproved: true,
    commissionRate: "2.8",
    ownerId: "college-005"
  },
  {
    id: "college-006",
    name: "University of Mumbai",
    city: "Mumbai",
    state: "Maharashtra",
    location: "Kalina, Santacruz East, Mumbai",
    description: "One of India's oldest universities offering comprehensive education across multiple disciplines.",
    website: "https://www.mu.ac.in",
    established: 1857,
    totalStudents: 450000,
    isApproved: true,
    commissionRate: "1.5",
    ownerId: "college-006"
  },
  {
    id: "college-007",
    name: "Jadavpur University",
    city: "Kolkata",
    state: "West Bengal",
    location: "188, Raja S.C. Mullick Road, Kolkata",
    description: "Renowned university known for engineering, arts, and sciences with strong research focus.",
    website: "https://www.jaduniv.edu.in",
    established: 1955,
    totalStudents: 12000,
    isApproved: true,
    commissionRate: "2.0",
    ownerId: "college-007"
  },
  {
    id: "college-008",
    name: "Indian Institute of Technology Kanpur",
    city: "Kanpur",
    state: "Uttar Pradesh",
    location: "IIT Kanpur, Kanpur, Uttar Pradesh",
    description: "Premier technical institute with excellence in engineering education and research.",
    website: "https://www.iitk.ac.in",
    established: 1959,
    totalStudents: 7500,
    isApproved: true,
    commissionRate: "2.7",
    ownerId: "college-008"
  },
  {
    id: "college-009",
    name: "Manipal Institute of Technology",
    city: "Manipal",
    state: "Karnataka",
    location: "Manipal Academy of Higher Education, Manipal",
    description: "Leading private engineering college with modern infrastructure and industry connections.",
    website: "https://www.manipal.edu",
    established: 1957,
    totalStudents: 25000,
    isApproved: true,
    commissionRate: "3.2",
    ownerId: "college-009"
  },
  {
    id: "college-010",
    name: "Birla Institute of Technology Pilani",
    city: "Pilani",
    state: "Rajasthan",
    location: "VidyaVihar Campus, Pilani, Rajasthan",
    description: "Prestigious engineering institute known for innovation and entrepreneurship culture.",
    website: "https://www.bits-pilani.ac.in",
    established: 1964,
    totalStudents: 18000,
    isApproved: true,
    commissionRate: "2.9",
    ownerId: "college-010"
  }
];

export const sampleCourses: InsertCourse[] = [
  // IIT Bombay
  { id: "course-001", name: "B.Tech Computer Science", collegeId: "college-001", duration: "4 years", fees: "250000", description: "Comprehensive computer science program with focus on algorithms, software engineering, and AI." },
  { id: "course-002", name: "M.Tech Artificial Intelligence", collegeId: "college-001", duration: "2 years", fees: "300000", description: "Advanced AI program covering machine learning, deep learning, and robotics." },
  { id: "course-003", name: "B.Tech Mechanical Engineering", collegeId: "college-001", duration: "4 years", fees: "250000", description: "Core mechanical engineering with specialization in design and manufacturing." },
  
  // IISc Bangalore  
  { id: "course-004", name: "M.Sc Physics", collegeId: "college-002", duration: "2 years", fees: "150000", description: "Research-oriented physics program with quantum mechanics and condensed matter focus." },
  { id: "course-005", name: "Ph.D Computer Science", collegeId: "college-002", duration: "5 years", fees: "200000", description: "Doctoral program in cutting-edge computer science research." },
  
  // Delhi University
  { id: "course-006", name: "B.A English Literature", collegeId: "college-003", duration: "3 years", fees: "45000", description: "Comprehensive literature program covering classical and contemporary works." },
  { id: "course-007", name: "B.Com Commerce", collegeId: "college-003", duration: "3 years", fees: "50000", description: "Business and commerce fundamentals with practical applications." },
  { id: "course-008", name: "M.A Economics", collegeId: "college-003", duration: "2 years", fees: "65000", description: "Advanced economics with policy analysis and quantitative methods." },
  
  // Anna University
  { id: "course-009", name: "B.E Electronics", collegeId: "college-004", duration: "4 years", fees: "180000", description: "Electronics engineering with VLSI and embedded systems focus." },
  { id: "course-010", name: "M.E Software Engineering", collegeId: "college-004", duration: "2 years", fees: "220000", description: "Advanced software engineering methodologies and project management." },
  
  // IIT Delhi
  { id: "course-011", name: "B.Tech Electrical Engineering", collegeId: "college-005", duration: "4 years", fees: "250000", description: "Electrical engineering with power systems and electronics specialization." },
  { id: "course-012", name: "M.Tech Data Science", collegeId: "college-005", duration: "2 years", fees: "350000", description: "Comprehensive data science with machine learning and big data analytics." }
];