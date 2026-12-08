import type { CategoryBodyDto, CategoryDto } from '../../../dto/category.dto';
import type { Category } from './category.service';

export function toCategory(dto: CategoryDto): Category {
  return { id: dto.id, name: dto.name };
}

export function toCategoryBody(name: string): CategoryBodyDto {
  return { name: name.trim() };
}