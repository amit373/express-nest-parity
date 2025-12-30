import {
  Controller,
  HttpCode,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Permissions,
  UsePipes,
} from '@common/decorators';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiBadRequestResponse,
  ApiParam,
  ApiBody,
  ApiBearerAuth,
} from '@common/swagger';
import { HttpStatus } from '@common/enums';
import { Student } from '@database/entities';
import { CreateStudentDto, UpdateStudentDto } from '@common/dto';
import { StudentService } from './student.service';
import { JwtAuthGuard, PermissionsGuard } from '@common/guards';
import { ValidationPipe } from '@common/pipes';

@ApiTags('students')
@ApiBearerAuth()
@Controller('/students')
@UsePipes(ValidationPipe)
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('students:read')
  @Get('/')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all students' })
  @ApiOkResponse({ description: 'List of all students', type: Student, isArray: true })
  async findAll(): Promise<Student[]> {
    return await this.studentService.findAll();
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('students:read')
  @Get('/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get a student by ID' })
  @ApiOkResponse({ description: 'Student found', type: Student })
  @ApiNotFoundResponse({ description: 'Student not found' })
  async findOne(
    @Param('id')
    @ApiParam({ name: 'id', description: 'Student ID', required: true, type: String })
    id: string
  ): Promise<Student | null> {
    return await this.studentService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('students:create')
  @Post('/')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new student' })
  @ApiCreatedResponse({ description: 'Student created successfully', type: Student })
  @ApiBadRequestResponse({ description: 'Invalid student data' })
  async create(
    @Body()
    @ApiBody({ description: 'Student data', type: CreateStudentDto, required: true })
    body: CreateStudentDto
  ): Promise<Student> {
    // Convert dateOfBirth string to Date if present
    const { dateOfBirth, ...rest } = body;
    const processedBody = {
      ...rest,
      ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }),
    };
    return await this.studentService.create(processedBody);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('students:update')
  @Put('/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a student' })
  @ApiOkResponse({ description: 'Student updated successfully', type: Student })
  @ApiNotFoundResponse({ description: 'Student not found' })
  async update(
    @Param('id')
    @ApiParam({ name: 'id', description: 'Student ID', required: true, type: String })
    id: string,
    @Body()
    @ApiBody({ description: 'Updated student data', type: UpdateStudentDto, required: true })
    body: UpdateStudentDto
  ): Promise<Student | null> {
    // Convert dateOfBirth string to Date if present
    const { dateOfBirth, ...rest } = body;
    const processedBody = {
      ...rest,
      ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }),
    };
    return await this.studentService.update(id, processedBody);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('students:delete')
  @Delete('/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a student' })
  @ApiOkResponse({ description: 'Student deleted successfully' })
  @ApiNotFoundResponse({ description: 'Student not found' })
  async remove(
    @Param('id')
    @ApiParam({ name: 'id', description: 'Student ID', required: true, type: String })
    id: string
  ): Promise<boolean> {
    return await this.studentService.remove(id);
  }
}
