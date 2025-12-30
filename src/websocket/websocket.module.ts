import { Module } from '@common/decorators';
import { StudentGateway } from './student.gateway';
import { CourseGateway } from './course.gateway';

@Module({
  providers: [StudentGateway, CourseGateway],
})
export class WebsocketModule {}
