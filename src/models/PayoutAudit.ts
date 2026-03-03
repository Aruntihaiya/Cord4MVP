import mongoose, { Schema, Document, Types } from 'mongoose';

export type AuditAction = 'CREATED' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';

export interface IPayoutAudit extends Document {
    payout_id: Types.ObjectId;
    action: AuditAction;
    user_id: Types.ObjectId;
    details?: string;
    timestamp: Date;
}

const PayoutAuditSchema: Schema = new Schema(
    {
        payout_id: { type: Schema.Types.ObjectId, ref: 'Payout', required: true },
        action: {
            type: String,
            enum: ['CREATED', 'SUBMITTED', 'APPROVED', 'REJECTED'],
            required: true
        },
        user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        details: { type: String },
        timestamp: { type: Date, default: Date.now },
    },
    { collection: 'payout_audits' }
);

export default mongoose.models.PayoutAudit || mongoose.model<IPayoutAudit>('PayoutAudit', PayoutAuditSchema);
