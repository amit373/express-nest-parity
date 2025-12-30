import {
  Server as GrpcServer,
  ServerUnaryCall,
  sendUnaryData,
  ServiceDefinition,
  UntypedServiceImplementation,
} from '@grpc/grpc-js';
import { LoggerService } from '@common/logger';
import { container } from '@common/di/di-container';
import { StudentGrpcService } from '@grpc/student.grpc.service';
import { loadProtoService } from './grpc-setup';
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
} from '@grpc/types';

const logger = new LoggerService('gRPC-Student');

/**
 * Registers the Student gRPC service with the gRPC server
 * Note: Manual resolution is acceptable in setup functions
 *
 * @param {GrpcServer} grpcServer - gRPC server instance
 * @param {string} studentProtoPath - Path to the student proto file
 * @returns {void}
 */
export const registerStudentGrpcService = (
  grpcServer: GrpcServer,
  studentProtoPath: string
): void => {
  try {
    const studentProto = loadProtoService(studentProtoPath, 'student') as {
      StudentService?: {
        service: ServiceDefinition<UntypedServiceImplementation>;
      };
    };

    if (!studentProto || !studentProto.StudentService) {
      logger.error('Failed to load StudentService from proto file');
      return;
    }

    // Note: Manual resolution is acceptable in setup functions
    const studentGrpcService = container.resolve(StudentGrpcService);

    grpcServer.addService(studentProto.StudentService.service, {
      GetStudents: (
        call: ServerUnaryCall<GetStudentsRequest, GetStudentsResponse>,
        callback: sendUnaryData<GetStudentsResponse>
      ) => {
        studentGrpcService.getStudents(call, callback);
      },
      GetStudent: (
        call: ServerUnaryCall<GetStudentRequest, GetStudentResponse>,
        callback: sendUnaryData<GetStudentResponse>
      ) => {
        studentGrpcService.getStudent(call, callback);
      },
      CreateStudent: (
        call: ServerUnaryCall<CreateStudentRequest, CreateStudentResponse>,
        callback: sendUnaryData<CreateStudentResponse>
      ) => {
        studentGrpcService.createStudent(call, callback);
      },
      UpdateStudent: (
        call: ServerUnaryCall<UpdateStudentRequest, UpdateStudentResponse>,
        callback: sendUnaryData<UpdateStudentResponse>
      ) => {
        studentGrpcService.updateStudent(call, callback);
      },
      DeleteStudent: (
        call: ServerUnaryCall<DeleteStudentRequest, DeleteStudentResponse>,
        callback: sendUnaryData<DeleteStudentResponse>
      ) => {
        studentGrpcService.deleteStudent(call, callback);
      },
    });

    logger.log('gRPC StudentService registered successfully');
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.stack : String(error);
    logger.error('Error registering StudentService:', errorMessage);
  }
};
