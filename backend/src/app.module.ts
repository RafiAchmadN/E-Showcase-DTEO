import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { GroupsModule } from './groups/groups.module';
import { DocumentsModule } from './documents/documents.module';
import { LogbookModule } from './logbook/logbook.module';
import { AnnouncementsModule } from './announcements/announcements.module';
import { AssessmentsModule } from './assessments/assessments.module';

// DB_TYPE selects the SQL dialect: 'postgres' (default, used by Docker/Render)
// or 'mysql' (used by shared hosts like cPanel that only offer MySQL/MariaDB).
const dbType = (process.env.DB_TYPE || 'postgres') as 'postgres' | 'mysql';

const databaseConfig: TypeOrmModuleOptions = {
  type: dbType,
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || (dbType === 'mysql' ? '3306' : '5432'), 10),
  username: process.env.DB_USER || 'simponi',
  password: process.env.DB_PASSWORD || 'simponi_secret_2026',
  database: process.env.DB_NAME || 'simponi_dteo',
  autoLoadEntities: true,
  // Default to true so tables are created automatically on first deploy.
  // Set DB_SYNCHRONIZE=false once the schema is stable to avoid accidental data loss.
  synchronize: process.env.DB_SYNCHRONIZE !== 'false',
  ssl:
    dbType === 'postgres' && process.env.DB_SSL === 'true'
      ? { rejectUnauthorized: false }
      : undefined,
} as TypeOrmModuleOptions;

@Module({
  imports: [
    TypeOrmModule.forRoot(databaseConfig),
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
