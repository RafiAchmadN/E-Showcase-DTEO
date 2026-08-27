import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Group } from '../groups/group.entity';

export enum DocumentType {
  CHARTER = 'CHARTER',
  LOGBOOK = 'LOGBOOK',
  REPORT = 'REPORT',
  CORRELATION = 'CORRELATION',
}

export enum DocumentStatus {
  NOT_UPLOADED = 'NOT_UPLOADED',
  SUBMITTED = 'SUBMITTED',
  APPROVED = 'APPROVED',
}

@Entity('documents')
export class Document {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: DocumentType })
  type: DocumentType;

  @Column({ nullable: true })
  fileUrl: string;

  @Column({
    type: 'enum',
    enum: DocumentStatus,
    default: DocumentStatus.NOT_UPLOADED,
  })
  status: DocumentStatus;

  @Column({ nullable: true })
  submittedAt: Date;

  @ManyToOne(() => Group, (group) => group.documents, { onDelete: 'CASCADE' })
  @JoinColumn()
  group: Group;

  @Column()
  groupId: string;
}
