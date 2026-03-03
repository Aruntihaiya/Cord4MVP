import mongoose, { Schema, Document, Types } from 'mongoose';

export type PayoutStatus = 'Draft' | 'Submitted' | 'Approved' | 'Rejected';
export type PayoutMode = 'UPI' | 'IMPS' | 'NEFT';

export interface IPayout extends Document {
    vendor_id: Types.ObjectId;
    amount: number;
    mode: PayoutMode;
    note?: string;
    status: PayoutStatus;
    decision_reason?: string;
    created_by: Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

const PayoutSchema: Schema = new Schema(
    {
        vendor_id: { type: Schema.Types.ObjectId, ref: 'Vendor', required: true },
        amount: { type: Number, required: true, min: 0.01 },
        mode: { type: String, enum: ['UPI', 'IMPS', 'NEFT'], required: true },
        note: { type: String },
        status: {
            type: String,
            enum: ['Draft', 'Submitted', 'Approved', 'Rejected'],
            default: 'Draft'
        },
        decision_reason: { type: String },
        created_by: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    },
    { timestamps: true }
);

export default mongoose.models.Payout || mongoose.model<IPayout>('Payout', PayoutSchema);
