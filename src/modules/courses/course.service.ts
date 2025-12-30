import { DataSource } from 'typeorm';
import { Injectable } from '@common/decorators';
import { Inject } from '@common/di';
import { Course } from '@database/entities';
import { DATA_SOURCE } from '@database/provider';

/**
 * Service for Course business logic operations
 * Handles all database operations for Course entities
 */
@Injectable()
export class CourseService {
  /**
   * Creates a new CourseService instance
   *
   * @param {DataSource} dataSource - TypeORM DataSource for database access
   */
  constructor(@Inject(DATA_SOURCE) private readonly dataSource: DataSource) {}

  /**
   * Creates a new course
   *
   * @param {Partial<Course>} courseData - Course data to create
   * @returns {Promise<Course>} Created course
   * @throws {Error} Mapped database error if creation fails
   */
  async create(courseData: Partial<Course>): Promise<Course> {
    const courseRepository = this.dataSource.getRepository(Course);
    const course = courseRepository.create(courseData);
    return await courseRepository.save(course);
  }

  /**
   * Gets all courses
   *
   * @returns {Promise<Course[]>} Array of all courses
   * @throws {Error} Mapped database error if query fails
   */
  async findAll(): Promise<Course[]> {
    const courseRepository = this.dataSource.getRepository(Course);
    return await courseRepository.find();
  }

  /**
   * Gets a course by ID
   *
   * @param {string} id - Course ID
   * @returns {Promise<Course | null>} Course or null if not found
   * @throws {Error} Mapped database error if query fails
   */
  async findOne(id: string): Promise<Course | null> {
    const courseRepository = this.dataSource.getRepository(Course);
    const course = await courseRepository.findOneBy({ id });
    return course || null;
  }

  /**
   * Gets a course by course ID
   *
   * @param {string} courseId - Course ID (unique identifier)
   * @returns {Promise<Course | null>} Course or null if not found
   * @throws {Error} Mapped database error if query fails
   */
  async findByCourseId(courseId: string): Promise<Course | null> {
    const courseRepository = this.dataSource.getRepository(Course);
    const course = await courseRepository.findOneBy({ courseId });
    return course || null;
  }

  /**
   * Updates an existing course
   *
   * @param {string} id - Course ID
   * @param {Partial<Course>} updateData - Data to update
   * @returns {Promise<Course | null>} Updated course or null if not found
   * @throws {Error} Mapped database error if update fails
   */
  async update(id: string, updateData: Partial<Course>): Promise<Course | null> {
    const courseRepository = this.dataSource.getRepository(Course);
    const existingCourse = await courseRepository.findOneBy({ id });

    if (!existingCourse) {
      return null;
    }

    Object.assign(existingCourse, updateData);
    return await courseRepository.save(existingCourse);
  }

  /**
   * Removes a course by ID
   *
   * @param {string} id - Course ID
   * @returns {Promise<boolean>} True if deleted, false if not found
   * @throws {Error} Mapped database error if deletion fails
   */
  async remove(id: string): Promise<boolean> {
    const courseRepository = this.dataSource.getRepository(Course);
    const result = await courseRepository.delete(id);
    return result.affected !== 0;
  }
}
