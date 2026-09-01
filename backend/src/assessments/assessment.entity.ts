import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Project } from '../projects/project.entity';
import { User } from '../users/user.entity';

@Entity('assessments')
export class Assessment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'decimal', precision: 5, scale: 2 })
  score: number;

  @Column({ type: 'text', nullable: true })
  feedback: string;

  // simple-json works across both PostgreSQL and MySQL (stored as text, serialized by TypeORM)
  @Column({ type: 'simple-json', nullable: true })
  criteria: Record<string, any>;

  @ManyToOne(() => Project, { onDelete: 'CASCADE' })
  @JoinColumn()
  project: Project;

  @Column()
  projectId: string;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn()
  assessor: User;

  @Column()
  assessorId: string;

  @CreateDateColumn()
  createdAt: Date;
}
