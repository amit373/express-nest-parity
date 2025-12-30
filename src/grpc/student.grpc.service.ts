import { StudentService } from '@modules/students';
import { status } from '@grpc/grpc-js';
import { Student } from '@database/entities';
import {
  GetStudentsRequest,
  GetStudentsResponse,
  GetStudentRequest,
  GetStudentResponse,
  CreateStudentRequest,
  CreateStudentResponse,
  UpdateStudentRequest,
  UpdateStudentResponse,
  DeleteStudentRequest,
  DeleteStudentResponse,
  StudentProto,
  StudentGrpcCall,
  StudentGrpcCallback,
} from './types';

/**
 * gRPC service for Student operations
 * Handles gRPC requests and delegates to StudentService
 */
export class StudentGrpcService {
  /**
   * Creates a new StudentGrpcService instance
   *
   * @param {StudentService} studentService - Student service for business logic
   */
  constructor(private readonly studentService: StudentService) {}

  // Convert snake_case proto fields to camelCase for service layer
  private protoToCamelCase(
    protoData:
      | Partial<CreateStudentRequest>
      | Partial<UpdateStudentRequest>
      | Record<string, unknown>
  ): Partial<Student> {
    if (!protoData) return {};

    const camelCase: Partial<Student> = {};
    const data = protoData as Record<string, unknown>;
    if (data.student_id !== undefined) camelCase.studentId = data.student_id as string;
    if (data.first_name !== undefined) camelCase.firstName = data.first_name as string;
    if (data.last_name !== undefined) camelCase.lastName = data.last_name as string;
    if (data.date_of_birth !== undefined)
      camelCase.dateOfBirth = data.date_of_birth
        ? new Date(data.date_of_birth as string)
        : undefined;
    if (data.created_at !== undefined)
      camelCase.createdAt = data.created_at ? new Date(data.created_at as string) : undefined;
    if (data.updated_at !== undefined)
      camelCase.updatedAt = data.updated_at ? new Date(data.updated_at as string) : undefined;

    // Copy other fields as-is
    if (data.id !== undefined) camelCase.id = data.id as string;
    if (data.email !== undefined) camelCase.email = data.email as string;
    if (data.phone !== undefined) camelCase.phone = data.phone as string;
    if (data.interests !== undefined) camelCase.interests = data.interests as string[];

    return camelCase;
  }

  // Convert camelCase service data to snake_case for proto response
  private camelToProto(student: Student | null): StudentProto | null {
    if (!student) return null;

    return {
      id: student.id,
      student_id: student.studentId,
      first_name: student.firstName,
      last_name: student.lastName,
      email: student.email,
      phone: student.phone || '',
      date_of_birth: student.dateOfBirth ? student.dateOfBirth.toISOString() : '',
      interests: student.interests || [],
      created_at: student.createdAt ? student.createdAt.toISOString() : '',
      updated_at: student.updatedAt ? student.updatedAt.toISOString() : '',
    };
  }

  async getStudents(
    call: StudentGrpcCall<GetStudentsRequest, GetStudentsResponse>,
    callback: StudentGrpcCallback<GetStudentsResponse>
  ) {
    try {
      const students = await this.studentService.findAll();
      callback(null, {
        students: students
          .map(s => this.camelToProto(s))
          .filter((s): s is StudentProto => s !== null),
      });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      callback(
        {
          code: status.INTERNAL,
          message: errorMessage,
          details: errorStack,
        },
        null
      );
    }
  }

  async getStudent(
    call: StudentGrpcCall<GetStudentRequest, GetStudentResponse>,
    callback: StudentGrpcCallback<GetStudentResponse>
  ) {
    try {
      const { id } = call.request;
      if (!id) {
        callback(
          {
            code: status.INVALID_ARGUMENT,
            message: 'Student ID is required',
          },
          null
        );
        return;
      }

      const student = await this.studentService.findOne(id);
      if (!student) {
        callback(
          {
            code: status.NOT_FOUND,
            message: `Student with ID ${id} not found`,
          },
          null
        );
        return;
      }

      callback(null, { student: this.camelToProto(student) });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      callback(
        {
          code: status.INTERNAL,
          message: errorMessage,
          details: errorStack,
        },
        null
      );
    }
  }

  async createStudent(
    call: StudentGrpcCall<CreateStudentRequest, CreateStudentResponse>,
    callback: StudentGrpcCallback<CreateStudentResponse>
  ) {
    try {
      const protoData = call.request;
      const studentData = this.protoToCamelCase(protoData);

      // Validate required fields
      if (!studentData.firstName || !studentData.lastName || !studentData.email) {
        callback(
          {
            code: status.INVALID_ARGUMENT,
            message: 'firstName, lastName, and email are required',
          },
          null
        );
        return;
      }

      const student = await this.studentService.create(studentData);
      const studentProto = this.camelToProto(student);
      if (!studentProto) {
        callback(
          {
            code: status.INTERNAL,
            message: 'Failed to convert student to proto format',
          },
          null
        );
        return;
      }
      callback(null, { student: studentProto });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      callback(
        {
          code: status.INTERNAL,
          message: errorMessage,
          details: errorStack,
        },
        null
      );
    }
  }

  async updateStudent(
    call: StudentGrpcCall<UpdateStudentRequest, UpdateStudentResponse>,
    callback: StudentGrpcCallback<UpdateStudentResponse>
  ) {
    try {
      const { id, ...protoData } = call.request;
      if (!id) {
        callback(
          {
            code: status.INVALID_ARGUMENT,
            message: 'Student ID is required',
          },
          null
        );
        return;
      }

      const updateData = this.protoToCamelCase(protoData);
      const student = await this.studentService.update(id, updateData);

      if (!student) {
        callback(
          {
            code: status.NOT_FOUND,
            message: `Student with ID ${id} not found`,
          },
          null
        );
        return;
      }

      callback(null, { student: this.camelToProto(student) });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      callback(
        {
          code: status.INTERNAL,
          message: errorMessage,
          details: errorStack,
        },
        null
      );
    }
  }

  async deleteStudent(
    call: StudentGrpcCall<DeleteStudentRequest, DeleteStudentResponse>,
    callback: StudentGrpcCallback<DeleteStudentResponse>
  ) {
    try {
      const { id } = call.request;
      if (!id) {
        callback(
          {
            code: status.INVALID_ARGUMENT,
            message: 'Student ID is required',
          },
          null
        );
        return;
      }

      const success = await this.studentService.remove(id);
      if (!success) {
        callback(
          {
            code: status.NOT_FOUND,
            message: `Student with ID ${id} not found`,
          },
          null
        );
        return;
      }

      callback(null, { success: true });
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'Internal server error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      callback(
        {
          code: status.INTERNAL,
          message: errorMessage,
          details: errorStack,
        },
        null
      );
    }
  }
}
