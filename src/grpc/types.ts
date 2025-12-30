import { ServerUnaryCall, sendUnaryData } from '@grpc/grpc-js';

// Student proto types
export interface GetStudentsRequest {}
export interface GetStudentsResponse {
  students: StudentProto[];
}

export interface GetStudentRequest {
  id: string;
}
export interface GetStudentResponse {
  student: StudentProto | null;
}

export interface CreateStudentRequest {
  student_id?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  date_of_birth?: string;
  interests?: string[];
}
export interface CreateStudentResponse {
  student: StudentProto;
}

export interface UpdateStudentRequest {
  id: string;
  student_id?: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  date_of_birth?: string;
  interests?: string[];
}
export interface UpdateStudentResponse {
  student: StudentProto | null;
}

export interface DeleteStudentRequest {
  id: string;
}
export interface DeleteStudentResponse {
  success: boolean;
}

export interface StudentProto {
  id: string;
  student_id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  date_of_birth: string;
  interests: string[];
  created_at: string;
  updated_at: string;
}

// Course proto types
export interface GetCoursesRequest {}
export interface GetCoursesResponse {
  courses: CourseProto[];
}

export interface GetCourseRequest {
  id: string;
}
export interface GetCourseResponse {
  course: CourseProto | null;
}

export interface CreateCourseRequest {
  course_id?: string;
  title?: string;
  description?: string;
  credits?: number;
  department?: string;
  max_enrollment?: number;
}
export interface CreateCourseResponse {
  course: CourseProto;
}

export interface UpdateCourseRequest {
  id: string;
  course_id?: string;
  title?: string;
  description?: string;
  credits?: number;
  department?: string;
  max_enrollment?: number;
}
export interface UpdateCourseResponse {
  course: CourseProto | null;
}

export interface DeleteCourseRequest {
  id: string;
}
export interface DeleteCourseResponse {
  success: boolean;
}

export interface CourseProto {
  id: string;
  course_id: string;
  title: string;
  description: string;
  credits: number;
  department: string;
  max_enrollment: number;
  created_at: string;
  updated_at: string;
}

// Type aliases for cleaner method signatures
export type StudentGrpcCall<TRequest, TResponse> = ServerUnaryCall<TRequest, TResponse>;
export type StudentGrpcCallback<TResponse> = sendUnaryData<TResponse>;
export type CourseGrpcCall<TRequest, TResponse> = ServerUnaryCall<TRequest, TResponse>;
export type CourseGrpcCallback<TResponse> = sendUnaryData<TResponse>;
