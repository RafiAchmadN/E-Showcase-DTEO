import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
} from 'typeorm';
import { Group } from '../groups/group.entity';
import { User } from '../users/user.entity';

export enum LogbookCategory {
  DEVELOPMENT = 'Development',
  MEETING = 'Meeting',
  RESEARCH = 'Research',
}

@Entity('logbook_entries')
export class LogbookEntry {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'enum', enum: LogbookCategory })
  category: LogbookCategory;

  @Column({ type: 'date' })
  date: Date;

  @Column()
  week: number;

  // simple-json works across both PostgreSQL and MySQL (stored as text, serialized by TypeORM)
  @Column({ type: 'simple-json', nullable: true })
  attachments: string[];

  @ManyToOne(() => Group, (group) => group.logbookEntries, {
    onDelete: 'CASCADE',
  })
  @JoinColumn()
  group: Group;

  @Column()
  groupId: string;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn()
  createdBy: User;

  @Column()
  createdById: string;

  @CreateDateColumn()
  createdAt: Date;
}
