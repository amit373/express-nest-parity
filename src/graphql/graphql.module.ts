import { Module } from '@common/decorators';
import { StudentResolver } from './student.resolver';
import { CourseResolver } from './course.resolver';

@Module({
  providers: [StudentResolver, CourseResolver],
})
export class GraphqlModule {}
