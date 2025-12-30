import { AppDataSource } from '@database/data-source';
import { Student, Course, Enrollment } from '@database/entities';
import { seedAuthData } from './auth.seed';
import { configuration } from '@config/configuration';

/**
 * Seeds the database with initial data
 * This is a standalone script that runs outside the application context
 * Note: Uses configuration() function which reads from process.env with defaults
 */
async function seed() {
  try {
    console.log('Initializing database connection...');
    // Configuration function will use environment variables or defaults
    // For seed scripts, defaults are acceptable
    const config = configuration();
    console.log(
      `Connecting to database: ${config.database.host}:${config.database.port}/${config.database.name}`
    );

    await AppDataSource.initialize();
    console.log('Database connected successfully');

    // Seed authentication data first
    await seedAuthData();

    const studentRepository = AppDataSource.getRepository(Student);
    const courseRepository = AppDataSource.getRepository(Course);
    const enrollmentRepository = AppDataSource.getRepository(Enrollment);

    // Clear existing data (order matters due to foreign keys)
    console.log('Clearing existing data...');
    const enrollmentsCount = await enrollmentRepository.count();
    const studentsCount = await studentRepository.count();
    const coursesCount = await courseRepository.count();

    if (enrollmentsCount > 0) {
      await enrollmentRepository.createQueryBuilder().delete().execute();
    }
    if (studentsCount > 0) {
      await studentRepository.createQueryBuilder().delete().execute();
    }
    if (coursesCount > 0) {
      await courseRepository.createQueryBuilder().delete().execute();
    }

    // Create Students
    console.log('Creating students...');
    const students = [
      {
        studentId: 'STU001',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@example.com',
        phone: '+1234567890',
        dateOfBirth: new Date('2000-01-15'),
        interests: ['Computer Science', 'Mathematics', 'Physics'],
      },
      {
        studentId: 'STU002',
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane.smith@example.com',
        phone: '+1234567891',
        dateOfBirth: new Date('2001-03-20'),
        interests: ['Biology', 'Chemistry'],
      },
      {
        studentId: 'STU003',
        firstName: 'Bob',
        lastName: 'Johnson',
        email: 'bob.johnson@example.com',
        phone: '+1234567892',
        dateOfBirth: new Date('1999-11-10'),
        interests: ['Engineering', 'Physics'],
      },
      {
        studentId: 'STU004',
        firstName: 'Alice',
        lastName: 'Williams',
        email: 'alice.williams@example.com',
        phone: '+1234567893',
        dateOfBirth: new Date('2002-05-25'),
        interests: ['Art', 'History', 'Literature'],
      },
      {
        studentId: 'STU005',
        firstName: 'Charlie',
        lastName: 'Brown',
        email: 'charlie.brown@example.com',
        phone: '+1234567894',
        dateOfBirth: new Date('2000-08-30'),
        interests: ['Business', 'Economics'],
      },
    ];

    const createdStudents = await studentRepository.save(students);
    console.log(`Created ${createdStudents.length} students`);

    // Create Courses
    console.log('Creating courses...');
    const courses = [
      {
        courseId: 'CS101',
        title: 'Introduction to Computer Science',
        description: 'Fundamental concepts of computer science and programming',
        credits: 3,
        department: 'Computer Science',
        maxEnrollment: 50,
      },
      {
        courseId: 'MATH201',
        title: 'Calculus I',
        description: 'Differential and integral calculus',
        credits: 4,
        department: 'Mathematics',
        maxEnrollment: 40,
      },
      {
        courseId: 'PHYS101',
        title: 'Physics Fundamentals',
        description: 'Basic principles of physics including mechanics and thermodynamics',
        credits: 3,
        department: 'Physics',
        maxEnrollment: 45,
      },
      {
        courseId: 'BIO101',
        title: 'Biology I',
        description: 'Introduction to cellular biology and genetics',
        credits: 3,
        department: 'Biology',
        maxEnrollment: 60,
      },
      {
        courseId: 'ENG201',
        title: 'English Literature',
        description: 'Survey of English literature from medieval to modern periods',
        credits: 3,
        department: 'English',
        maxEnrollment: 35,
      },
      {
        courseId: 'ECON101',
        title: 'Principles of Economics',
        description: 'Introduction to microeconomics and macroeconomics',
        credits: 3,
        department: 'Economics',
        maxEnrollment: 50,
      },
    ];

    const createdCourses = await courseRepository.save(courses);
    console.log(`Created ${createdCourses.length} courses`);

    // Create Enrollments
    console.log('Creating enrollments...');
    const enrollments = [
      {
        enrollmentId: 'ENR001',
        student: createdStudents[0], // John Doe
        course: createdCourses[0], // CS101
        grade: 'A',
        isActive: true,
      },
      {
        enrollmentId: 'ENR002',
        student: createdStudents[0], // John Doe
        course: createdCourses[1], // MATH201
        grade: 'B+',
        isActive: true,
      },
      {
        enrollmentId: 'ENR003',
        student: createdStudents[0], // John Doe
        course: createdCourses[2], // PHYS101
        grade: 'A-',
        isActive: true,
      },
      {
        enrollmentId: 'ENR004',
        student: createdStudents[1], // Jane Smith
        course: createdCourses[3], // BIO101
        grade: 'A',
        isActive: true,
      },
      {
        enrollmentId: 'ENR005',
        student: createdStudents[1], // Jane Smith
        course: createdCourses[2], // PHYS101
        grade: 'B',
        isActive: true,
      },
      {
        enrollmentId: 'ENR006',
        student: createdStudents[2], // Bob Johnson
        course: createdCourses[0], // CS101
        grade: 'A+',
        isActive: true,
      },
      {
        enrollmentId: 'ENR007',
        student: createdStudents[2], // Bob Johnson
        course: createdCourses[2], // PHYS101
        grade: 'A',
        isActive: true,
      },
      {
        enrollmentId: 'ENR008',
        student: createdStudents[3], // Alice Williams
        course: createdCourses[4], // ENG201
        grade: 'A',
        isActive: true,
      },
      {
        enrollmentId: 'ENR009',
        student: createdStudents[4], // Charlie Brown
        course: createdCourses[5], // ECON101
        grade: 'B+',
        isActive: true,
      },
      {
        enrollmentId: 'ENR010',
        student: createdStudents[4], // Charlie Brown
        course: createdCourses[0], // CS101
        grade: 'B',
        isActive: true,
      },
    ];

    const createdEnrollments = await enrollmentRepository.save(enrollments);
    console.log(`Created ${createdEnrollments.length} enrollments`);

    console.log('\n✅ Seed completed successfully!');
    console.log(`   - ${createdStudents.length} students`);
    console.log(`   - ${createdCourses.length} courses`);
    console.log(`   - ${createdEnrollments.length} enrollments`);

    await AppDataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    await AppDataSource.destroy();
    process.exit(1);
  }
}

seed();
