import { hashPassword } from "./auth";

export const createSampleUsers = async () => {
  return [
    {
      username: "student",
      email: "student@example.com", 
      password: await hashPassword("password123"),
      firstName: "Student",
      lastName: "User",
      role: "student" as const,
    },
    {
      username: "college",
      email: "college@example.com",
      password: await hashPassword("password123"), 
      firstName: "College",
      lastName: "Representative",
      role: "college" as const,
    },
    {
      username: "admin",
      email: "admin@example.com",
      password: await hashPassword("password123"),
      firstName: "Admin",
      lastName: "User", 
      role: "admin" as const,
    },
  ];
};