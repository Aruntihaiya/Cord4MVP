import mongoose, { Schema, Document, Types } from 'mongoose';

export type AuditAction = 'CREATED' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';

export interface IPayoutAudit extends Document {
    payout_id: Types.ObjectId;
    action: AuditAction;
    user_id: Types.ObjectId;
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
        timestamp: { type: Date, default: Date.now },
    },
    { collection: 'payout_audits' } // Explicitly set the collection name
);

export default mongoose.models.PayoutAudit || mongoose.model<IPayoutAudit>('PayoutAudit', PayoutAuditSchema);
