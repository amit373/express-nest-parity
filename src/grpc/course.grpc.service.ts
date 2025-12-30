import { CourseService } from '@modules/courses';
import { status } from '@grpc/grpc-js';
import { Course } from '@database/entities';
import {
  GetCoursesRequest,
  GetCoursesResponse,
  GetCourseRequest,
  GetCourseResponse,
  CreateCourseRequest,
  CreateCourseResponse,
  UpdateCourseRequest,
  UpdateCourseResponse,
  DeleteCourseRequest,
  DeleteCourseResponse,
  CourseProto,
  CourseGrpcCall,
  CourseGrpcCallback,
} from './types';

/**
 * gRPC service for Course operations
 * Handles gRPC requests and delegates to CourseService
 */
export class CourseGrpcService {
  /**
   * Creates a new CourseGrpcService instance
   *
   * @param {CourseService} courseService - Course service for business logic
   */
  constructor(private readonly courseService: CourseService) {}

  // Convert snake_case proto fields to camelCase for service layer
  private protoToCamelCase(
    protoData: Partial<CreateCourseRequest> | Partial<UpdateCourseRequest> | Record<string, unknown>
  ): Partial<Course> {
    if (!protoData) return {};

    const camelCase: Partial<Course> = {};
    const data = protoData as Record<string, unknown>;
    if (data.course_id !== undefined) camelCase.courseId = data.course_id as string;
    if (data.max_enrollment !== undefined) camelCase.maxEnrollment = data.max_enrollment as number;
    if (data.created_at !== undefined)
      camelCase.createdAt = data.created_at ? new Date(data.created_at as string) : undefined;
    if (data.updated_at !== undefined)
      camelCase.updatedAt = data.updated_at ? new Date(data.updated_at as string) : undefined;

    // Copy other fields as-is
    if (data.id !== undefined) camelCase.id = data.id as string;
    if (data.title !== undefined) camelCase.title = data.title as string;
    if (data.description !== undefined) camelCase.description = data.description as string;
    if (data.credits !== undefined) camelCase.credits = data.credits as number;
    if (data.department !== undefined) camelCase.department = data.department as string;

    return camelCase;
  }

  // Convert camelCase service data to snake_case for proto response
  private camelToProto(course: Course | null): CourseProto | null {
    if (!course) return null;

    return {
      id: course.id,
      course_id: course.courseId,
      title: course.title,
      description: course.description || '',
      credits: course.credits || 0,
      department: course.department || '',
      max_enrollment: course.maxEnrollment || 0,
      created_at: course.createdAt ? course.createdAt.toISOString() : '',
      updated_at: course.updatedAt ? course.updatedAt.toISOString() : '',
    };
  }

  async getCourses(
    call: CourseGrpcCall<GetCoursesRequest, GetCoursesResponse>,
    callback: CourseGrpcCallback<GetCoursesResponse>
  ) {
    try {
      const courses = await this.courseService.findAll();
      callback(null, {
        courses: courses.map(c => this.camelToProto(c)).filter((c): c is CourseProto => c !== null),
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

  async getCourse(
    call: CourseGrpcCall<GetCourseRequest, GetCourseResponse>,
    callback: CourseGrpcCallback<GetCourseResponse>
  ) {
    try {
      const { id } = call.request;
      if (!id) {
        callback(
          {
            code: status.INVALID_ARGUMENT,
            message: 'Course ID is required',
          },
          null
        );
        return;
      }

      const course = await this.courseService.findOne(id);
      if (!course) {
        callback(
          {
            code: status.NOT_FOUND,
            message: `Course with ID ${id} not found`,
          },
          null
        );
        return;
      }

      callback(null, { course: this.camelToProto(course) });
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

  async createCourse(
    call: CourseGrpcCall<CreateCourseRequest, CreateCourseResponse>,
    callback: CourseGrpcCallback<CreateCourseResponse>
  ) {
    try {
      const protoData = call.request;
      const courseData = this.protoToCamelCase(protoData);

      // Validate required fields
      if (!courseData.title) {
        callback(
          {
            code: status.INVALID_ARGUMENT,
            message: 'title is required',
          },
          null
        );
        return;
      }

      const course = await this.courseService.create(courseData);
      const courseProto = this.camelToProto(course);
      if (!courseProto) {
        callback(
          {
            code: status.INTERNAL,
            message: 'Failed to convert course to proto format',
          },
          null
        );
        return;
      }
      callback(null, { course: courseProto });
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

  async updateCourse(
    call: CourseGrpcCall<UpdateCourseRequest, UpdateCourseResponse>,
    callback: CourseGrpcCallback<UpdateCourseResponse>
  ) {
    try {
      const { id, ...protoData } = call.request;
      if (!id) {
        callback(
          {
            code: status.INVALID_ARGUMENT,
            message: 'Course ID is required',
          },
          null
        );
        return;
      }

      const updateData = this.protoToCamelCase(protoData);
      const course = await this.courseService.update(id, updateData);

      if (!course) {
        callback(
          {
            code: status.NOT_FOUND,
            message: `Course with ID ${id} not found`,
          },
          null
        );
        return;
      }

      callback(null, { course: this.camelToProto(course) });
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

  async deleteCourse(
    call: CourseGrpcCall<DeleteCourseRequest, DeleteCourseResponse>,
    callback: CourseGrpcCallback<DeleteCourseResponse>
  ) {
    try {
      const { id } = call.request;
      if (!id) {
        callback(
          {
            code: status.INVALID_ARGUMENT,
            message: 'Course ID is required',
          },
          null
        );
        return;
      }

      const success = await this.courseService.remove(id);
      if (!success) {
        callback(
          {
            code: status.NOT_FOUND,
            message: `Course with ID ${id} not found`,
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
