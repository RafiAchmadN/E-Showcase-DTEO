import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  ManyToMany,
  OneToMany,
  JoinTable,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Project } from '../projects/project.entity';
import { Document } from '../documents/document.entity';
import { LogbookEntry } from '../logbook/logbook-entry.entity';

@Entity('groups')
export class Group {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  semester: string;

  @Column()
  department: string;

  @ManyToOne(() => User, { eager: true })
  @JoinColumn()
  supervisor: User;

  @Column({ nullable: true })
  supervisorId: string;

  @ManyToMany(() => User)
  @JoinTable({ name: 'group_members' })
  members: User[];

  @OneToMany(() => Project, (project) => project.group)
  project: Project[];

  @OneToMany(() => Document, (doc) => doc.group)
  documents: Document[];

  @OneToMany(() => LogbookEntry, (entry) => entry.group)
  logbookEntries: LogbookEntry[];

  @CreateDateColumn()
  createdAt: Date;
}
