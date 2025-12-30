import { Server, Socket } from 'socket.io';
import { Server as HttpServer } from 'http';
import { StudentService } from '@modules/students';
import { LoggerService } from '@common/logger';
import { JwtService, JwtPayload } from '@common/services';
import { Student } from '@database/entities';

interface SocketData {
  user?: JwtPayload;
}

interface SocketWithData extends Socket {
  data: SocketData;
}

interface CreateStudentPayload {
  firstName: string;
  lastName: string;
  email: string;
  dateOfBirth?: string;
  phone?: string;
  interests?: string[];
}

interface UpdateStudentPayload {
  firstName?: string;
  lastName?: string;
  email?: string;
  dateOfBirth?: string;
  phone?: string;
  interests?: string[];
}

export class StudentGateway {
  private io: Server;
  private logger: LoggerService;

  constructor(
    private readonly studentService: StudentService,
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

      socket.on('join-student-room', (studentId: string) => {
        socket.join(`student-${studentId}`);
        this.logger.log(`Client ${socket.id} joined room: student-${studentId}`);
      });

      socket.on('get-students', async () => {
        try {
          const students = await this.studentService.findAll();
          socket.emit('students-list', students);
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.stack : String(error);
          this.logger.error('Error fetching students', errorMessage);
          socket.emit('error', { message: 'Failed to fetch students' });
        }
      });

      socket.on('get-student', async (id: string) => {
        try {
          if (!id) {
            socket.emit('error', { message: 'Student ID is required' });
            return;
          }
          const student = await this.studentService.findOne(id);
          socket.emit('student-data', student);
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.stack : String(error);
          this.logger.error(`Error fetching student`, errorMessage);
          socket.emit('error', { message: 'Failed to fetch student' });
        }
      });

      socket.on('create-student', async (studentData: unknown) => {
        try {
          if (
            !studentData ||
            typeof studentData !== 'object' ||
            !('firstName' in studentData) ||
            !('lastName' in studentData) ||
            !('email' in studentData)
          ) {
            socket.emit('error', { message: 'firstName, lastName, and email are required' });
            return;
          }
          const payload = studentData as CreateStudentPayload;
          // Convert dateOfBirth string to Date if present
          const { dateOfBirth, ...rest } = payload;
          const processedData: Partial<Student> = {
            ...rest,
            ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }),
          };
          const student = await this.studentService.create(processedData);
          this.io.emit('student-created', student); // Broadcast to all clients
          socket.emit('student-created-response', student);
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.stack : String(error);
          this.logger.error('Error creating student', errorMessage);
          socket.emit('error', { message: 'Failed to create student' });
        }
      });

      socket.on('update-student', async (data: { id: string; updateData: unknown }) => {
        try {
          const { id, updateData } = data;
          if (!id) {
            socket.emit('error', { message: 'Student ID is required' });
            return;
          }
          const payload = updateData as UpdateStudentPayload;
          // Convert dateOfBirth string to Date if present
          const { dateOfBirth, ...rest } = payload || {};
          const processedData: Partial<Student> = {
            ...rest,
            ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }),
          };
          const student = await this.studentService.update(id, processedData);
          if (student) {
            this.io.to(`student-${id}`).emit('student-updated', student); // Send to specific room
            this.io.emit('student-updated', student); // Broadcast to all clients
            socket.emit('student-updated-response', student);
          } else {
            socket.emit('error', { message: 'Student not found' });
          }
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.stack : String(error);
          this.logger.error(`Error updating student`, errorMessage);
          socket.emit('error', { message: 'Failed to update student' });
        }
      });

      socket.on('delete-student', async (id: string) => {
        try {
          if (!id) {
            socket.emit('error', { message: 'Student ID is required' });
            return;
          }
          const success = await this.studentService.remove(id);
          if (success) {
            this.io.emit('student-deleted', { id });
            socket.emit('student-deleted-response', { id });
          } else {
            socket.emit('error', { message: 'Student not found' });
          }
        } catch (error: unknown) {
          const errorMessage = error instanceof Error ? error.stack : String(error);
          this.logger.error(`Error deleting student ${id}`, errorMessage);
          socket.emit('error', { message: `Failed to delete student ${id}` });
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
