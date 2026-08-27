import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Project } from './project.entity';

@Entity('project_tools')
export class ProjectTool {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @ManyToOne(() => Project, (project) => project.tools, {
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  project: Project;

  @Column()
  projectId: string;
}
