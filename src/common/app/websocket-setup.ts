import { Server } from 'http';
import { LoggerService } from '@common/logger';
import { container } from '@common/di';
import { StudentService } from '@modules/students';
import { CourseService } from '@modules/courses';
import { StudentGateway } from '@websocket/student.gateway';
import { CourseGateway } from '@websocket/course.gateway';
import { JwtService } from '@common/services/jwt.service';

const logger = new LoggerService('WebSocket');

/**
 * Sets up WebSocket gateways for Student and Course operations
 * Note: Setup functions are not classes, so they must resolve dependencies manually
 *
 * @param {Server} httpServer - HTTP server instance for WebSocket upgrade
 * @throws {Error} If setup fails
 */
export const setupWebSocket = (httpServer: Server): void => {
  try {
    // Setup Student WebSocket Gateway
    // Note: Manual resolution is acceptable in setup functions
    const studentService = container.resolve(StudentService);
    const jwtService = container.resolve(JwtService);
    const studentGateway = new StudentGateway(studentService, jwtService);
    studentGateway.initialize(httpServer);
    logger.log('Student WebSocket gateway initialized');

    // Setup Course WebSocket Gateway
    // Note: Manual resolution is acceptable in setup functions
    const courseService = container.resolve(CourseService);
    const courseGateway = new CourseGateway(courseService, jwtService);
    courseGateway.initialize(httpServer);
    logger.log('Course WebSocket gateway initialized');
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.stack : String(error);
    logger.error('Error setting up WebSocket:', errorMessage);
    throw error;
  }
};
