import { Module } from '@common/decorators';
import { AuthModule } from '@modules/auth';
import { StudentModule } from '@modules/students';
import { CourseModule } from '@modules/courses';
import { HealthModule } from '@modules/health';
import { DatabaseModule } from '@database/module';
import { GraphqlModule } from '@graphql/graphql.module';
import { GrpcModule } from '@grpc/grpc.module';
import { WebsocketModule } from '@websocket/websocket.module';

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    StudentModule,
    CourseModule,
    HealthModule,
    GraphqlModule,
    GrpcModule,
    WebsocketModule,
  ],
})
export class AppModule {}
