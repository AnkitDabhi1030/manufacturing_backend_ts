import { PartModel, PartType, IPart } from "../models/part";
import { CreateRawPartDto, CreateAssembledPartDto } from "../dtos/partDto";
import mongoose from "mongoose";
type CreatedPartResponse =
  | { id: string; name: string; type: PartType.RAW }
  | { id: string; name: string; type: PartType.ASSEMBLED; parts: { id: string; quantity: number }[] };
  
export class PartService {
  /**
   * Generate a unique string id like "bolt-1"
   */
   private async validatePartIds(parts: { id: string; quantity: number }[]): Promise<Boolean> {
  // Extract all ids from input array
  const ids = parts.map(p => p.id);

  // Find matching documents
  const foundParts = await PartModel.find({ id: { $in: ids } });

  // Compare lengths
  if (foundParts.length !== ids.length) {
    throw new Error("Some invalid part ids were passed");
  }

  return true;
}

  private async generatePartId(name: string): Promise<string> {
    const base = name.toLowerCase().replace(/\s+/g, "-");
    const count = await PartModel.countDocuments({ name: new RegExp(`^${name}$`, "i") });
    return `${base}-${count + 1}`;
  }

  /**
   * Create a new part (raw or assembled)
   */
  async createPart(data: CreateRawPartDto | CreateAssembledPartDto): Promise<CreatedPartResponse> {
  
    const exists = await PartModel.findOne({ name: data.name });
    if (exists) {
      throw new Error(`Part with name "${data.name}" already exists`);
    }

    const customId = await this.generatePartId(data.name);
    
    // if ASSEMBLED, validate no circular deps
    if (data.type === PartType.ASSEMBLED && "parts" in data) {
      let partsArray = data.parts;
      await this.validatePartIds(partsArray);
      await this.validateNoCircularDependency(data.parts, data.name);
    }

     const part = await new PartModel({
      id: customId, // ✅ generate custom id
      name: data.name,
      type: data.type,
      // quantity: data.quantity || 0,
      parts: "parts" in data ? data.parts : undefined,
    }).save();

      if (part.type === PartType.ASSEMBLED) {
          return {
            id: part.id,
            name: part.name,
            type: part.type,
            parts: part.parts ?? [],
          };
        }
    // ✅ return only required fields
    return {
      id: part.id,
      name: part.name,
      type: part.type,
      
      // quantity: part.quantity,
    };
  }


async addStock(partId: string, quantity: number): Promise<void> {
  const part = await PartModel.findOne({ id: partId });
  if (!part) throw new Error("Part not found");

  if (part.type === PartType.RAW) {
  
    part.quantity += quantity;
    await part.save();
  } else {
    if (!part.parts) throw new Error("Assembled part missing definition");

    // 🔹 check availability of children
    for (const cp of part.parts) {
      const child = await PartModel.findOne({ id: cp.id });
      if (!child) throw new Error(`Child part ${cp.id} not found`);
       const required = cp.quantity * quantity;
  const available = child.quantity;
      const missing = required - available;
      if (child.quantity < cp.quantity * quantity) {
        throw new Error(
          `Insufficient stock - ${child.id} required ${missing} more units to complete this order.(needed: ${required}, available: ${available})`
        );
      }
    }

    // 🔹 deduct from children
    for (const cp of part.parts) {
      await PartModel.findOneAndUpdate(
        { id: cp.id },
        { $inc: { quantity: -(cp.quantity * quantity) } }
      );
    }

    // 🔹 increment assembled part stock
    part.quantity += quantity;
    await part.save();
  }
}

  /**
   * Prevent circular dependencies
   */
private async validateNoCircularDependency(
  parts: { id: string; quantity: number }[],
  parentName: string,
  visited: Set<string> = new Set()
): Promise<void> {
  for (const cp of parts) {
    if (visited.has(cp.id)) {
      throw new Error(`Circular dependency detected for ${cp.id}`);
    }
    visited.add(cp.id);

    // 🔑 Lookup by your custom "id" field, not Mongo's _id
    const child = await PartModel.findOne({ id: cp.id });
    if (child && child.parts) {
      await this.validateNoCircularDependency(child.parts, parentName, visited);
    }
  }
}

}
