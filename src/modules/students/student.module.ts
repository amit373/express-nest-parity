import { Module } from '@common/decorators';
import { StudentService } from './student.service';
import { StudentController } from './student.controller';

@Module({
  providers: [StudentService],
  controllers: [StudentController],
})
export class StudentModule {}
