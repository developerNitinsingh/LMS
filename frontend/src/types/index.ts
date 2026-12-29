export type User = {
  _id: string;
  name: string;
  email: string;
  role?: "admin" | "mentor" | "student" | "user";
  courseEnrolledIn?: string[];
};

export type Lecture = {
  _id?: string;
  title?: string;
  description?: string;
  thumbnailUrl?: string;
  videoUrl?: string;
};

export type Course = {
  _id: string;
  title: string;
  description?: string;
  instructor?: string;
  duration?: number;
  price?: number;
  category?: string;
  imageUrl?: string;
  createdBy?: string;
  createdAt?: string;
  lectures?: Lecture[];
};

export type EnrolledUser = {
  _id: string;
  name: string;
  email: string;
  age?: number;
};

export type AppView = "explore" | "learning" | "teaching" | "account";
