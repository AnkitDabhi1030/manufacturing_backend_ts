import { Request, Response } from "express";
import { validate } from "class-validator";
import { plainToInstance } from "class-transformer";
import {
  CreateRawPartDto,
  CreateAssembledPartDto,
  AddStockDto,
} from "../dtos/partDto";
import { PartService } from "../services/partService";
import { PartType } from "../models/part";

const partService = new PartService();

export class PartController {
  /**
   * Create raw or assembled part
   */
async createPart(req: Request, res: Response): Promise<void> {
  try {
    let dto;
    console.log("CCREATE PART RAW REQ BODY");

    console.log(req.body);
    if (req.body.type === PartType.RAW) {
      dto = plainToInstance(CreateRawPartDto, req.body);
    } else if (req.body.type === PartType.ASSEMBLED) {
      dto = plainToInstance(CreateAssembledPartDto, req.body);
    } else {
      res.status(400).json({ message: "Invalid part type" });
      return;
    }

    const errors = await validate(dto);
    if (errors.length > 0) {
      res.status(400).json({status:"FAILED", errors });
      return;
    }

    const part = await partService.createPart(dto);
    res.status(201).json({status:"SUCCESS", ...part});
  } catch (error: any) {
    res.status(400).json({status:"FAILED", message: error.message });
  }
}


  /**
   * Add stock to raw or assembled part
   */
  async addStock(req: Request, res: Response): Promise<void> {
    try {
      const dto = plainToInstance(AddStockDto, req.body);
      const errors = await validate(dto, { whitelist: true });
      if (errors.length > 0) {
        res.status(400).json({ errors });
        return;
      }

      await partService.addStock(req.params.partId, dto.quantity);

      res.status(200).json({ status: "SUCCESS" });
    } catch (error: any) {
      res.status(400).json({ status: "FAILED", message: error.message });
    }
  }
}
