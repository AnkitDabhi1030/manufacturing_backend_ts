import {
  IsArray,
  ValidateNested,
  IsEnum,
  IsNotEmpty,
  IsString,
  IsInt,
  Min,
} from "class-validator";
import { Type } from "class-transformer";
import { PartType } from "../models/part";

// -------------------------
// Raw Part DTO
// -------------------------
export class CreateRawPartDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsEnum(PartType, { message: "type must be RAW" })
  type!: PartType; // only RAW allowed
}

// -------------------------
// Constituent part for assemblies
// -------------------------
class ConstituentPartDto {
  @IsString()
  @IsNotEmpty()
  id!: string;   // <-- ✅ use your custom "id" (like bolt-1, nut-1)

  @IsInt()
  @Min(1)
  quantity!: number;
}

// -------------------------
// Assembled Part DTO
// -------------------------
export class CreateAssembledPartDto {
  @IsString()
  @IsNotEmpty()
  name!: string;

  @IsEnum(PartType, { message: "type must be ASSEMBLED" })
  type!: PartType; // only ASSEMBLED allowed

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ConstituentPartDto)
  parts!: ConstituentPartDto[];
}

// -------------------------
// Add Stock DTO
// -------------------------
export class AddStockDto {
  @IsInt()
  @Min(1)
  quantity!: number;
}
