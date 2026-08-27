import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Project } from './project.entity';

@Entity('project_features')
export class ProjectFeature {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @ManyToOne(() => Project, (project) => project.features, {
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  project: Project;

  @Column()
  projectId: string;
}
