import { Schema, model, Document } from "mongoose";

export enum PartType {
  RAW = "RAW",
  ASSEMBLED = "ASSEMBLED",
}

// Each constituent part (used in assemblies)
export interface IConstituentPart {
  id: string;       // reference to another Part (like "bolt-1")
  quantity: number; // how many needed
}

// The main Part interface (what a Part document looks like in MongoDB)
export interface IPart extends Document {
  id: string;              // custom part ID, e.g., "bolt-1"
  name: string;
  type: PartType;
  quantity: number;
  parts?: IConstituentPart[]; // only if ASSEMBLED
  createdAt: Date;
  updatedAt: Date;
}

const ConstituentPartSchema = new Schema<IConstituentPart>(
  {
    id: { type: String, required: true, trim: true }, 
    quantity: { type: Number, required: true, min: 1 },
  },
  { _id: false } 
);

const PartSchema = new Schema<IPart>(
  {
    id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    type: {
      type: String,
      required: true,
      enum: Object.values(PartType),
    },
    quantity: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    parts: {
      type: [ConstituentPartSchema],
      required: function () {
        return this.type === PartType.ASSEMBLED;
      },
      default: undefined,
    },
  },
  {
    timestamps: true,
  }
);

export const PartModel = model<IPart>("Part", PartSchema);
