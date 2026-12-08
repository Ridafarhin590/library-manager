import type { CategoryDto } from './category.dto';

export interface BookDto {
  readonly id: number;
  readonly title: string;
  readonly author: string;
  readonly isbn: string;
  readonly totalCopies: number;
  readonly availableCopies: number;
  readonly categories: readonly CategoryDto[];
  readonly createdAt: string;
  readonly updatedAt: string;
}

export interface BookBodyDto {
  readonly title: string;
  readonly author: string;
  readonly isbn: string;
  readonly totalCopies: number;
}

export interface AssignCategoriesBodyDto {
  readonly categoryIds: readonly number[];
}