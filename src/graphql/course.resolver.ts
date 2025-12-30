import { Arg, Mutation, Query, Resolver, Authorized } from 'type-graphql';
import { CourseService } from '@modules/courses';
import { Course } from '@database/entities';
import { CreateCourseDto, UpdateCourseDto } from '@common/dto';

/**
 * GraphQL resolver for Course operations
 */
@Resolver(() => Course)
export class CourseResolver {
  /**
   * Creates a new CourseResolver instance
   *
   * @param {CourseService} courseService - Course service for business logic
   */
  constructor(private readonly courseService: CourseService) {}

  /**
   * Gets all courses
   * Requires authentication and courses:read permission
   *
   * @param {GraphQLContext} ctx - GraphQL context
   * @returns {Promise<Course[]>} Array of all courses
   */
  @Authorized(['courses:read'])
  @Query(() => [Course])
  async courses(): Promise<Course[]> {
    return await this.courseService.findAll();
  }

  /**
   * Gets a course by ID
   * Requires authentication and courses:read permission
   *
   * @param {string} id - Course ID
   * @returns {Promise<Course | null>} Course or null if not found
   */
  @Authorized(['courses:read'])
  @Query(() => Course, { nullable: true })
  async course(@Arg('id') id: string): Promise<Course | null> {
    return await this.courseService.findOne(id);
  }

  /**
   * Creates a new course
   * Requires authentication and courses:create permission
   *
   * @param {CreateCourseDto} input - Course creation data
   * @returns {Promise<Course>} Created course
   */
  @Authorized(['courses:create'])
  @Mutation(() => Course)
  async createCourse(@Arg('input') input: CreateCourseDto): Promise<Course> {
    return await this.courseService.create(input);
  }

  /**
   * Updates an existing course
   * Requires authentication and courses:update permission
   *
   * @param {string} id - Course ID
   * @param {UpdateCourseDto} input - Course update data
   * @returns {Promise<Course | null>} Updated course or null if not found
   */
  @Authorized(['courses:update'])
  @Mutation(() => Course, { nullable: true })
  async updateCourse(
    @Arg('id') id: string,
    @Arg('input') input: UpdateCourseDto
  ): Promise<Course | null> {
    return await this.courseService.update(id, input);
  }

  /**
   * Deletes a course
   * Requires authentication and courses:delete permission
   *
   * @param {string} id - Course ID
   * @returns {Promise<boolean>} True if deleted, false if not found
   */
  @Authorized(['courses:delete'])
  @Mutation(() => Boolean)
  async deleteCourse(@Arg('id') id: string): Promise<boolean> {
    return await this.courseService.remove(id);
  }
}
