import { Injectable } from '@common/decorators';
import { Inject } from '@common/di';
import { DataSource } from 'typeorm';
import { Student } from '@database/entities';
import { DATA_SOURCE } from '@database/provider';

/**
 * Service for Student business logic operations
 * Handles all database operations for Student entities
 */
@Injectable()
export class StudentService {
  /**
   * Creates a new StudentService instance
   *
   * @param {DataSource} dataSource - TypeORM DataSource for database access
   */
  constructor(@Inject(DATA_SOURCE) private readonly dataSource: DataSource) {}

  /**
   * Creates a new student
   *
   * @param {Partial<Student>} studentData - Student data to create
   * @returns {Promise<Student>} Created student
   * @throws {Error} Mapped database error if creation fails
   */
  async create(studentData: Partial<Student>): Promise<Student> {
    const studentRepository = this.dataSource.getRepository(Student);
    const student = studentRepository.create(studentData);
    return await studentRepository.save(student);
  }

  /**
   * Gets all students
   *
   * @returns {Promise<Student[]>} Array of all students
   * @throws {Error} Mapped database error if query fails
   */
  async findAll(): Promise<Student[]> {
    const studentRepository = this.dataSource.getRepository(Student);
    return await studentRepository.find();
  }

  /**
   * Gets a student by ID
   *
   * @param {string} id - Student ID
   * @returns {Promise<Student | null>} Student or null if not found
   * @throws {Error} Mapped database error if query fails
   */
  async findOne(id: string): Promise<Student | null> {
    const studentRepository = this.dataSource.getRepository(Student);
    const student = await studentRepository.findOneBy({ id });
    return student || null;
  }

  /**
   * Gets a student by student ID
   *
   * @param {string} studentId - Student ID (unique identifier)
   * @returns {Promise<Student | null>} Student or null if not found
   * @throws {Error} Mapped database error if query fails
   */
  async findByStudentId(studentId: string): Promise<Student | null> {
    const studentRepository = this.dataSource.getRepository(Student);
    const student = await studentRepository.findOneBy({ studentId });
    return student || null;
  }

  /**
   * Updates an existing student
   *
   * @param {string} id - Student ID
   * @param {Partial<Student>} updateData - Data to update
   * @returns {Promise<Student | null>} Updated student or null if not found
   * @throws {Error} Mapped database error if update fails
   */
  async update(id: string, updateData: Partial<Student>): Promise<Student | null> {
    const studentRepository = this.dataSource.getRepository(Student);
    const existingStudent = await studentRepository.findOneBy({ id });

    if (!existingStudent) {
      return null;
    }

    Object.assign(existingStudent, updateData);
    return await studentRepository.save(existingStudent);
  }

  /**
   * Removes a student by ID
   *
   * @param {string} id - Student ID
   * @returns {Promise<boolean>} True if deleted, false if not found
   * @throws {Error} Mapped database error if deletion fails
   */
  async remove(id: string): Promise<boolean> {
    const studentRepository = this.dataSource.getRepository(Student);
    const result = await studentRepository.delete(id);
    return result.affected !== 0;
  }
}
