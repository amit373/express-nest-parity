import {
  Server as GrpcServer,
  ServerUnaryCall,
  sendUnaryData,
  ServiceDefinition,
  UntypedServiceImplementation,
} from '@grpc/grpc-js';
import { LoggerService } from '@common/logger';
import { container } from '@common/di/di-container';
import { CourseGrpcService } from '@grpc/course.grpc.service';
import { loadProtoService } from './grpc-setup';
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
} from '@grpc/types';

const logger = new LoggerService('gRPC-Course');

/**
 * Registers the Course gRPC service with the gRPC server
 * Note: Manual resolution is acceptable in setup functions
 *
 * @param {GrpcServer} grpcServer - gRPC server instance
 * @param {string} courseProtoPath - Path to the course proto file
 * @returns {void}
 */
export const registerCourseGrpcService = (
  grpcServer: GrpcServer,
  courseProtoPath: string
): void => {
  try {
    const courseProto = loadProtoService(courseProtoPath, 'course') as {
      CourseService?: {
        service: ServiceDefinition<UntypedServiceImplementation>;
      };
    };

    if (!courseProto || !courseProto.CourseService) {
      logger.error('Failed to load CourseService from proto file');
      return;
    }

    // Note: Manual resolution is acceptable in setup functions
    const courseGrpcService = container.resolve(CourseGrpcService);

    grpcServer.addService(courseProto.CourseService.service, {
      GetCourses: (
        call: ServerUnaryCall<GetCoursesRequest, GetCoursesResponse>,
        callback: sendUnaryData<GetCoursesResponse>
      ) => {
        courseGrpcService.getCourses(call, callback);
      },
      GetCourse: (
        call: ServerUnaryCall<GetCourseRequest, GetCourseResponse>,
        callback: sendUnaryData<GetCourseResponse>
      ) => {
        courseGrpcService.getCourse(call, callback);
      },
      CreateCourse: (
        call: ServerUnaryCall<CreateCourseRequest, CreateCourseResponse>,
        callback: sendUnaryData<CreateCourseResponse>
      ) => {
        courseGrpcService.createCourse(call, callback);
      },
      UpdateCourse: (
        call: ServerUnaryCall<UpdateCourseRequest, UpdateCourseResponse>,
        callback: sendUnaryData<UpdateCourseResponse>
      ) => {
        courseGrpcService.updateCourse(call, callback);
      },
      DeleteCourse: (
        call: ServerUnaryCall<DeleteCourseRequest, DeleteCourseResponse>,
        callback: sendUnaryData<DeleteCourseResponse>
      ) => {
        courseGrpcService.deleteCourse(call, callback);
      },
    });

    logger.log('gRPC CourseService registered successfully');
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.stack : String(error);
    logger.error('Error registering CourseService:', errorMessage);
  }
};
