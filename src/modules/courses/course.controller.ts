import {
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Controller,
  HttpCode,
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
import { CourseService } from './course.service';
import { Course } from '@database/entities';
import { CreateCourseDto, UpdateCourseDto } from '@common/dto';
import { JwtAuthGuard, PermissionsGuard } from '@common/guards';
import { ValidationPipe } from '@common/pipes';

@ApiTags('courses')
@ApiBearerAuth()
@Controller('/courses')
@UsePipes(ValidationPipe)
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('courses:read')
  @Get('/')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get all courses' })
  @ApiOkResponse({ description: 'List of all courses', type: Course, isArray: true })
  async findAll(): Promise<Course[]> {
    return await this.courseService.findAll();
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('courses:read')
  @Get('/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get a course by ID' })
  @ApiOkResponse({ description: 'Course found', type: Course })
  @ApiNotFoundResponse({ description: 'Course not found' })
  async findOne(
    @Param('id')
    @ApiParam({ name: 'id', description: 'Course ID', required: true, type: String })
    id: string
  ): Promise<Course | null> {
    return await this.courseService.findOne(id);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('courses:create')
  @Post('/')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new course' })
  @ApiCreatedResponse({ description: 'Course created successfully', type: Course })
  @ApiBadRequestResponse({ description: 'Invalid course data' })
  async create(
    @Body()
    @ApiBody({ description: 'Course data', type: CreateCourseDto, required: true })
    body: CreateCourseDto
  ): Promise<Course> {
    return await this.courseService.create(body);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('courses:update')
  @Put('/:id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Update a course' })
  @ApiOkResponse({ description: 'Course updated successfully', type: Course })
  @ApiNotFoundResponse({ description: 'Course not found' })
  async update(
    @Param('id')
    @ApiParam({ name: 'id', description: 'Course ID', required: true, type: String })
    id: string,
    @Body()
    @ApiBody({ description: 'Updated course data', type: UpdateCourseDto, required: true })
    body: UpdateCourseDto
  ): Promise<Course | null> {
    return await this.courseService.update(id, body);
  }

  @UseGuards(JwtAuthGuard, PermissionsGuard)
  @Permissions('courses:delete')
  @Delete('/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete a course' })
  @ApiOkResponse({ description: 'Course deleted successfully' })
  @ApiNotFoundResponse({ description: 'Course not found' })
  async remove(
    @Param('id')
    @ApiParam({ name: 'id', description: 'Course ID', required: true, type: String })
    id: string
  ): Promise<boolean> {
    return await this.courseService.remove(id);
  }
}
