import { Module } from '@common/decorators';
import { CourseService } from './course.service';
import { CourseController } from './course.controller';

@Module({
  providers: [CourseService],
  controllers: [CourseController],
})
export class CourseModule {}
