import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Document, DocumentStatus } from './document.entity';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { User } from '../users/user.entity';
import { Role } from '../common/decorators/roles.decorator';

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(Document)
    private documentsRepository: Repository<Document>,
  ) {}

  async findAll(groupId?: string): Promise<Document[]> {
    const where: any = {};
    if (groupId) {
      where.groupId = groupId;
    }
    return this.documentsRepository.find({
      where,
      relations: ['group'],
      order: { type: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Document> {
    const document = await this.documentsRepository.findOne({
      where: { id },
      relations: ['group'],
    });

    if (!document) {
      throw new NotFoundException(`Document with ID ${id} not found`);
    }

    return document;
  }

  async findByGroup(groupId: string): Promise<Document[]> {
    return this.documentsRepository.find({
      where: { groupId },
      relations: ['group'],
      order: { type: 'ASC' },
    });
  }

  async create(createDocumentDto: CreateDocumentDto): Promise<Document> {
    const document = this.documentsRepository.create(createDocumentDto);
    return this.documentsRepository.save(document);
  }

  async update(
    id: string,
    updateDocumentDto: UpdateDocumentDto,
    user: User,
  ): Promise<Document> {
    const document = await this.findOne(id);

    if (updateDocumentDto.status === DocumentStatus.APPROVED && user.role === Role.MAHASISWA) {
      throw new ForbiddenException('Only admin or dosen can approve documents');
    }

    if (updateDocumentDto.fileUrl) {
      document.fileUrl = updateDocumentDto.fileUrl;
      document.status = DocumentStatus.SUBMITTED;
      document.submittedAt = new Date();
    }

    if (updateDocumentDto.status) {
      document.status = updateDocumentDto.status;
    }

    return this.documentsRepository.save(document);
  }

  async submit(id: string, fileUrl: string): Promise<Document> {
    const document = await this.findOne(id);
    document.fileUrl = fileUrl;
    document.status = DocumentStatus.SUBMITTED;
    document.submittedAt = new Date();
    return this.documentsRepository.save(document);
  }

  async approve(id: string): Promise<Document> {
    const document = await this.findOne(id);
    document.status = DocumentStatus.APPROVED;
    return this.documentsRepository.save(document);
  }

  async remove(id: string): Promise<void> {
    const document = await this.findOne(id);
    await this.documentsRepository.remove(document);
  }
}
