import { Server as GrpcServer, ServerCredentials, loadPackageDefinition } from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import * as path from 'path';
import * as fs from 'fs';
import { LoggerService } from '@common/logger';
import { ConfigService } from '@config/config.service';
import { container } from '@common/di';
import { registerStudentGrpcService } from './student-grpc-setup';
import { registerCourseGrpcService } from './course-grpc-setup';

const logger = new LoggerService('gRPC');

const findProtoPath = (protoFileName: string): string => {
  const possiblePaths = [
    path.join(__dirname, '../../grpc', protoFileName), // Dev: from dist/common/app
    path.join(process.cwd(), 'src/grpc', protoFileName), // Dev: from project root
    path.join(process.cwd(), 'dist/grpc', protoFileName), // Prod: from project root
  ];

  const foundPath = possiblePaths.find(p => {
    try {
      return fs.existsSync(p);
    } catch {
      return false;
    }
  });

  return foundPath || possiblePaths[0]!;
};

/**
 * Loads a gRPC proto service definition
 *
 * @param {string} protoPath - Path to the proto file
 * @param {string} packageName - Package name in the proto file
 * @returns {unknown} Proto service definition
 */
export const loadProtoService = (protoPath: string, packageName: string): unknown => {
  const packageDefinition = protoLoader.loadSync(protoPath, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  });

  const protoDescriptor = loadPackageDefinition(packageDefinition) as Record<string, unknown>;
  return protoDescriptor[packageName];
};

/**
 * Sets up gRPC server and registers all services
 *
 * @returns {GrpcServer} Configured gRPC server instance
 */
export const setupGrpc = (): GrpcServer => {
  const grpcServer = new GrpcServer();

  try {
    // Register Student service
    const studentProtoPath = findProtoPath('student.proto');
    registerStudentGrpcService(grpcServer, studentProtoPath);

    // Register Course service
    const courseProtoPath = findProtoPath('course.proto');
    registerCourseGrpcService(grpcServer, courseProtoPath);
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.stack : String(error);
    logger.error('Error setting up gRPC services:', errorMessage);
  }

  return grpcServer;
};

/**
 * Starts the gRPC server on the configured port
 *
 * @param {GrpcServer} grpcServer - gRPC server instance
 * @returns {void}
 */
export const startGrpcServer = (grpcServer: GrpcServer): void => {
  try {
    const configService = container.resolve<ConfigService>(ConfigService);
    const grpcPort = configService.getGrpcPort();

    grpcServer.bindAsync(
      `0.0.0.0:${grpcPort}`,
      ServerCredentials.createInsecure(),
      (error: Error | null, port: number) => {
        if (error) {
          const errorMessage = error instanceof Error ? error.stack : String(error);
          logger.error('gRPC server error:', errorMessage);
        } else {
          logger.log(`gRPC server running on port ${port}`);
          grpcServer.start();
        }
      }
    );
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.stack : String(error);
    logger.error('Error starting gRPC server:', errorMessage);
  }
};
