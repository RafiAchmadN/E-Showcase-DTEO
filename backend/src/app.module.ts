import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { GroupsModule } from './groups/groups.module';
import { DocumentsModule } from './documents/documents.module';
import { LogbookModule } from './logbook/logbook.module';
import { AnnouncementsModule } from './announcements/announcements.module';
import { AssessmentsModule } from './assessments/assessments.module';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      username: process.env.DB_USER || 'simponi',
      password: process.env.DB_PASSWORD || 'simponi_secret_2026',
      database: process.env.DB_NAME || 'simponi_dteo',
      autoLoadEntities: true,
      synchronize: process.env.NODE_ENV !== 'production',
    }),
    AuthModule,
    UsersModule,
    ProjectsModule,
    GroupsModule,
    DocumentsModule,
    LogbookModule,
    AnnouncementsModule,
    AssessmentsModule,
  ],
})
export class AppModule {}
