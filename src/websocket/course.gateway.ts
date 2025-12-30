import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import { CourseService } from '@modules/courses';
import { LoggerService } from '@common/logger';
import { JwtService, JwtPayload } from '@common/services';

interface SocketData {
  user?: JwtPayload;
}

interface SocketWithData extends Socket {
  data: SocketData;
}

interface CreateCoursePayload {
  title: string;
  description?: string;
  credits?: number;
  department?: string;
  maxEnrollment?: number;
}

interface UpdateCoursePayload {
  title?: string;
  description?: string;
  credits?: number;
  department?: string;
  maxEnrollment?: number;
}

export class CourseGateway {
  private io: Server;
  private logger: LoggerService;

  constructor(
    private readonly courseService: CourseService,
    private readonly jwtService: JwtService
  ) {
    this.logger = new LoggerService('WebSocket');
  }

  initialize(server: HttpServer): void {
    this.io = new Server(server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST'],
      },
    });

    this.io.use((socket, next) => {
      try {
        const authToken =
          (socket.handshake.auth &&
          typeof socket.handshake.auth === 'object' &&
          'token' in socket.handshake.auth
            ? (socket.handshake.auth as { token?: string }).token
            : undefined) ||
          (socket.handshake.headers && typeof socket.handshake.headers['authorization'] === 'string'
            ? socket.handshake.headers['authorization']
            : undefined);

        let token: string | undefined;
        if (authToken) {
          const parts = String(authToken).split(' ');
          token = parts.length === 2 && parts[0] === 'Bearer' ? parts[1] : String(authToken);
        }

        if (!token) {
          return next(new Error('Unauthorized: missing token'));
        }

        const payload = this.jwtService.verify(token) as JwtPayload;
        (socket as SocketWithData).data.user = payload;
        next();
      } catch {
        next(new Error('Unauthorized: invalid token'));
      }
    });

    this.io.on('connection', (socket: Socket) => {
      this.logger.log(`Client connected: ${socket.id}`);

      socket.on('join-course-room', (courseId: string) => {
        socket.join(`course-${courseId}`);
        this.logger.log(`Client ${socket.id} joined room: course-${courseId}`);
      });

      socket.on('get-courses', async () => {
        try {
          const courses = await this.courseService.findAll();
          socket.emit('courses-list', courses);
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.stack : String(error);
          this.logger.error('Error fetching courses', errorMessage);
          socket.emit('error', { message: 'Failed to fetch courses' });
        }
      });

      socket.on('get-course', async (id: string) => {
        try {
          if (!id) {
            socket.emit('error', { message: 'Course ID is required' });
            return;
          }
          const course = await this.courseService.findOne(id);
          socket.emit('course-data', course);
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.stack : String(error);
          this.logger.error(`Error fetching course ${id}`, errorMessage);
          socket.emit('error', { message: `Failed to fetch course ${id}` });
        }
      });

      socket.on('create-course', async (courseData: unknown) => {
        try {
          if (!courseData || typeof courseData !== 'object' || !('title' in courseData)) {
            socket.emit('error', { message: 'Course title is required' });
            return;
          }
          const payload = courseData as CreateCoursePayload;
          const course = await this.courseService.create(payload);
          this.io.emit('course-created', course); // Broadcast to all clients
          socket.emit('course-created-response', course);
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.stack : String(error);
          this.logger.error('Error creating course', errorMessage);
          socket.emit('error', { message: 'Failed to create course' });
        }
      });

      socket.on('update-course', async (data: { id: string; updateData: unknown }) => {
        try {
          const { id, updateData } = data;
          if (!id) {
            socket.emit('error', { message: 'Course ID is required' });
            return;
          }
          const payload = updateData as UpdateCoursePayload;
          const course = await this.courseService.update(id, payload);
          if (course) {
            this.io.to(`course-${id}`).emit('course-updated', course); // Send to specific room
            this.io.emit('course-updated', course); // Broadcast to all clients
            socket.emit('course-updated-response', course);
          } else {
            socket.emit('error', { message: 'Course not found' });
          }
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.stack : String(error);
          this.logger.error(`Error updating course`, errorMessage);
          socket.emit('error', { message: 'Failed to update course' });
        }
      });

      socket.on('delete-course', async (id: string) => {
        try {
          if (!id) {
            socket.emit('error', { message: 'Course ID is required' });
            return;
          }
          const success = await this.courseService.remove(id);
          if (success) {
            this.io.emit('course-deleted', { id });
            socket.emit('course-deleted-response', { id });
          } else {
            socket.emit('error', { message: 'Course not found' });
          }
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.stack : String(error);
          this.logger.error(`Error deleting course ${id}`, errorMessage);
          socket.emit('error', { message: `Failed to delete course ${id}` });
        }
      });

      socket.on('disconnect', () => {
        this.logger.log(`Client disconnected: ${socket.id}`);
      });
    });
  }

  emitToRoom(room: string, event: string, data: unknown): void {
    this.io.to(room).emit(event, data);
  }

  emitToAll(event: string, data: unknown): void {
    this.io.emit(event, data);
  }
}
