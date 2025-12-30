import { Module } from '@common/decorators';
import { StudentGrpcService } from './student.grpc.service';
import { CourseGrpcService } from './course.grpc.service';

@Module({
  providers: [StudentGrpcService, CourseGrpcService],
})
export class GrpcModule {}
