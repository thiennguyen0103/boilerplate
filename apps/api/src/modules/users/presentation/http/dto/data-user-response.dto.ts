import { ApiProperty } from '@nestjs/swagger';

import { UserResponseDto } from './user-response.dto';

export class DataUserResponseDto {
  @ApiProperty({ type: UserResponseDto })
  data!: UserResponseDto;
}

export class NullableDataUserResponseDto {
  @ApiProperty({ type: UserResponseDto, nullable: true })
  data!: UserResponseDto | null;
}
