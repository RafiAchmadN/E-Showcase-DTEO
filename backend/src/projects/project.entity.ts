import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  OneToMany,
  OneToOne,
  JoinTable,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Group } from '../groups/group.entity';
import { ProjectImage } from './project-image.entity';
import { ProjectFeature } from './project-feature.entity';
import { ProjectTool } from './project-tool.entity';

export enum ProjectStatus {
  DRAFT = 'DRAFT',
  PENDING_REVIEW = 'PENDING_REVIEW',
  PUBLISHED = 'PUBLISHED',
  REJECTED = 'REJECTED',
}

@Entity('projects')
export class Project {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column()
  category: string;

  @Column()
  batchYear: string;

  @Column({ nullable: true })
  thumbnailUrl: string;

  @Column({ nullable: true })
  videoUrl: string;

  @Column({
    type: 'enum',
    enum: ProjectStatus,
    default: ProjectStatus.DRAFT,
  })
  status: ProjectStatus;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn()
  supervisor: User;

  @Column({ nullable: true })
  supervisorId: string;

  @ManyToMany(() => User)
  @JoinTable({ name: 'project_members' })
  members: User[];

  @ManyToOne(() => Group, (group) => group.project, { nullable: true })
  @JoinColumn()
  group: Group;

  @Column({ nullable: true })
  groupId: string;

  @OneToMany(() => ProjectImage, (image) => image.project, { cascade: true })
  images: ProjectImage[];

  @OneToMany(() => ProjectFeature, (feature) => feature.project, {
    cascade: true,
  })
  features: ProjectFeature[];

  @OneToMany(() => ProjectTool, (tool) => tool.project, { cascade: true })
  tools: ProjectTool[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
