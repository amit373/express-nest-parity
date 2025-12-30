import { AppDataSource } from '@database/data-source';
import { User } from '@database/entities';
import { Role } from '@database/entities';
import { Permission } from '@database/entities';
import { BcryptService } from '@common/services/bcrypt.service';
import { ConfigService } from '@config/config.service';

export async function seedAuthData() {
  console.log('Seeding authentication data...');

  const configService = new ConfigService();
  const bcryptService = new BcryptService(configService);

  const userRepository = AppDataSource.getRepository(User);
  const roleRepository = AppDataSource.getRepository(Role);
  const permissionRepository = AppDataSource.getRepository(Permission);

  // Create permissions
  const permissions = [
    {
      name: 'students:create',
      resource: 'students',
      action: 'create',
      description: 'Create students',
    },
    { name: 'students:read', resource: 'students', action: 'read', description: 'Read students' },
    {
      name: 'students:update',
      resource: 'students',
      action: 'update',
      description: 'Update students',
    },
    {
      name: 'students:delete',
      resource: 'students',
      action: 'delete',
      description: 'Delete students',
    },
    {
      name: 'courses:create',
      resource: 'courses',
      action: 'create',
      description: 'Create courses',
    },
    { name: 'courses:read', resource: 'courses', action: 'read', description: 'Read courses' },
    {
      name: 'courses:update',
      resource: 'courses',
      action: 'update',
      description: 'Update courses',
    },
    {
      name: 'courses:delete',
      resource: 'courses',
      action: 'delete',
      description: 'Delete courses',
    },
    { name: 'users:manage', resource: 'users', action: 'manage', description: 'Manage users' },
  ];

  for (const permData of permissions) {
    const existingPerm = await permissionRepository.findOne({ where: { name: permData.name } });
    if (!existingPerm) {
      const permission = new Permission();
      Object.assign(permission, permData);
      await permissionRepository.save(permission);
      console.log(`Created permission: ${permData.name}`);
    }
  }

  // Create roles
  const roles = [
    { name: 'admin', description: 'Administrator with full access' },
    { name: 'teacher', description: 'Teacher role with course and student management' },
    { name: 'student', description: 'Student role with read access' },
  ];

  for (const roleData of roles) {
    const existingRole = await roleRepository.findOne({ where: { name: roleData.name } });
    if (!existingRole) {
      const role = new Role();
      Object.assign(role, roleData);

      // Assign permissions based on role
      if (roleData.name === 'admin') {
        const allPermissions = await permissionRepository.find();
        role.permissions = allPermissions;
      } else if (roleData.name === 'teacher') {
        const teacherPermissions = await permissionRepository.find({
          where: [
            { name: 'students:read' },
            { name: 'students:create' },
            { name: 'courses:read' },
            { name: 'courses:create' },
          ],
        });
        role.permissions = teacherPermissions;
      } else if (roleData.name === 'student') {
        const studentPermissions = await permissionRepository.find({
          where: [{ name: 'students:read' }, { name: 'courses:read' }],
        });
        role.permissions = studentPermissions;
      }

      await roleRepository.save(role);
      console.log(`Created role: ${roleData.name}`);
    }
  }

  // Create admin user
  const adminUser = await userRepository.findOne({ where: { email: 'admin@example.com' } });
  if (!adminUser) {
    const adminRole = await roleRepository.findOne({ where: { name: 'admin' } });
    const hashedPassword = await bcryptService.hash('admin123');

    const user = new User();
    user.email = 'admin@example.com';
    user.password = hashedPassword;
    user.firstName = 'Admin';
    user.lastName = 'User';
    user.roles = adminRole ? [adminRole] : [];

    await userRepository.save(user);
    console.log('Created admin user: admin@example.com');
  }

  // Create teacher user
  const teacherUser = await userRepository.findOne({ where: { email: 'teacher@example.com' } });
  if (!teacherUser) {
    const teacherRole = await roleRepository.findOne({ where: { name: 'teacher' } });
    const hashedPassword = await bcryptService.hash('teacher123');

    const user = new User();
    user.email = 'teacher@example.com';
    user.password = hashedPassword;
    user.firstName = 'Teacher';
    user.lastName = 'User';
    user.roles = teacherRole ? [teacherRole] : [];

    await userRepository.save(user);
    console.log('Created teacher user: teacher@example.com');
  }

  // Create student user
  const studentUser = await userRepository.findOne({ where: { email: 'student@example.com' } });
  if (!studentUser) {
    const studentRole = await roleRepository.findOne({ where: { name: 'student' } });
    const hashedPassword = await bcryptService.hash('student123');

    const user = new User();
    user.email = 'student@example.com';
    user.password = hashedPassword;
    user.firstName = 'Student';
    user.lastName = 'User';
    user.roles = studentRole ? [studentRole] : [];

    await userRepository.save(user);
    console.log('Created student user: student@example.com');
  }

  console.log('Authentication data seeding completed!');
}
