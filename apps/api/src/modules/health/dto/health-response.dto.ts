import { ApiProperty } from '@nestjs/swagger';

export class HealthResponseDto {
  @ApiProperty({ example: 'ok' })
  status!: string;

  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2026-04-04T00:00:00.000Z',
  })
  timestamp!: string;
}
