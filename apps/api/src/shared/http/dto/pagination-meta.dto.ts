import { ApiProperty } from '@nestjs/swagger';

export class PaginationMetaDto {
  @ApiProperty({ example: 1, description: '1-based page index' })
  page!: number;

  @ApiProperty({ example: 20, description: 'Page size' })
  limit!: number;

  @ApiProperty({ example: 100, description: 'Total matching records' })
  total!: number;
}
