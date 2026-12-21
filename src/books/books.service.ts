import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';
import { Book } from './entities/book.entity.js';
import { Role } from '../users/entities/user.entity.js';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book) private booksRepo: Repository<Book>,
  ) {}

  async create(dto: CreateBookDto) {
    try {
      const book = this.booksRepo.create(dto);
      return await this.booksRepo.save(book);
    } catch (error: any) {
      if (error?.code === '23505' || error?.driverError?.code === '23505') {
        throw new ConflictException('A book with this ISBN already exists');
      }
      throw error;
    }
  }

  // The methods below are the generated placeholders.
  // We'll replace them one by one in the next tasks.
  findAll() {
  return this.booksRepo.find();
}

async findOne(id: string) {
  const book = await this.booksRepo.findOne({ where: { id } });
  if (!book) {
    throw new NotFoundException(`Book ${id} not found`);
  }
  return book;
}

  async update(id: string, dto: UpdateBookDto) {
  const book = await this.findOne(id);
  Object.assign(book, dto);
  try {
    return await this.booksRepo.save(book);
  } catch (error: any) {
    if (error?.code === '23505' || error?.driverError?.code === '23505') {
      throw new ConflictException('A book with this ISBN already exists');
    }
    throw error;
  }
}
  async remove(id: string) {
  const book = await this.findOne(id);
  await this.booksRepo.remove(book);
  return { message: `Book ${id} deleted` };
}

async borrow(id: string, userId: string) {
  const result = await this.booksRepo.update(
    { id, available: true },
    { available: false, borrowedById: userId },
  );

  if (result.affected === 0) {
    await this.findOne(id); // throws 404 if the book doesn't exist
    throw new ConflictException('Book is already borrowed');
  }
  return this.findOne(id);
}
async returnBook(id: string, user: { sub: string; role: Role }) {
  const book = await this.findOne(id);

  if (book.available) {
    throw new ConflictException('Book is not currently borrowed');
  }
  if (user.role === Role.MEMBER && book.borrowedById !== user.sub) {
    throw new ForbiddenException('You can only return books you borrowed');
  }

  await this.booksRepo.update(
    { id, available: false },
    { available: true, borrowedById: null },
  );
  return this.findOne(id);
}
}