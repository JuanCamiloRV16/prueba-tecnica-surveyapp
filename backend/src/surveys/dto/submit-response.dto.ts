import {
  IsArray,
  ValidateNested,
  IsInt,
  IsOptional,
  IsString,
} from 'class-validator';
import { Type } from 'class-transformer';

export class SubmitAnswerDto {
  @IsInt()
  questionId: number;

  @IsInt()
  @IsOptional()
  optionId?: number;

  @IsString()
  @IsOptional()
  textValue?: string;

  @IsInt()
  @IsOptional()
  numericValue?: number;
}

export class SubmitResponseDto {
  @IsString()
  @IsOptional()
  respondentName?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SubmitAnswerDto)
  answers: SubmitAnswerDto[];
}
