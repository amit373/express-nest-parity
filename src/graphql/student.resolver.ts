import { Arg, Mutation, Query, Resolver, Authorized } from 'type-graphql';
import { StudentService } from '@modules/students';
import { Student } from '@database/entities';
import { CreateStudentDto, UpdateStudentDto } from '@common/dto';

/**
 * GraphQL resolver for Student operations
 */
@Resolver(() => Student)
export class StudentResolver {
  /**
   * Creates a new StudentResolver instance
   *
   * @param {StudentService} studentService - Student service for business logic
   */
  constructor(private readonly studentService: StudentService) {}

  /**
   * Gets all students
   * Requires authentication and students:read permission
   *
   * @param {GraphQLContext} ctx - GraphQL context
   * @returns {Promise<Student[]>} Array of all students
   */
  @Authorized(['students:read'])
  @Query(() => [Student])
  async students(): Promise<Student[]> {
    return await this.studentService.findAll();
  }

  /**
   * Gets a student by ID
   * Requires authentication and students:read permission
   *
   * @param {string} id - Student ID
   * @returns {Promise<Student | null>} Student or null if not found
   */
  @Authorized(['students:read'])
  @Query(() => Student, { nullable: true })
  async student(@Arg('id') id: string): Promise<Student | null> {
    return await this.studentService.findOne(id);
  }

  /**
   * Creates a new student
   * Requires authentication and students:create permission
   *
   * @param {CreateStudentDto} input - Student creation data
   * @returns {Promise<Student>} Created student
   */
  @Authorized(['students:create'])
  @Mutation(() => Student)
  async createStudent(@Arg('input') input: CreateStudentDto): Promise<Student> {
    // Convert dateOfBirth string to Date if present
    const { dateOfBirth, ...rest } = input;
    const processedInput = {
      ...rest,
      ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }),
    };
    return await this.studentService.create(processedInput);
  }

  /**
   * Updates an existing student
   * Requires authentication and students:update permission
   *
   * @param {string} id - Student ID
   * @param {UpdateStudentDto} input - Student update data
   * @returns {Promise<Student | null>} Updated student or null if not found
   */
  @Authorized(['students:update'])
  @Mutation(() => Student, { nullable: true })
  async updateStudent(
    @Arg('id') id: string,
    @Arg('input') input: UpdateStudentDto
  ): Promise<Student | null> {
    // Convert dateOfBirth string to Date if present
    const { dateOfBirth, ...rest } = input;
    const processedInput = {
      ...rest,
      ...(dateOfBirth && { dateOfBirth: new Date(dateOfBirth) }),
    };
    return await this.studentService.update(id, processedInput);
  }

  /**
   * Deletes a student
   * Requires authentication and students:delete permission
   *
   * @param {string} id - Student ID
   * @returns {Promise<boolean>} True if deleted, false if not found
   */
  @Authorized(['students:delete'])
  @Mutation(() => Boolean)
  async deleteStudent(@Arg('id') id: string): Promise<boolean> {
    return await this.studentService.remove(id);
  }
}
