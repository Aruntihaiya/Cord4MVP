import mongoose, { Schema, Document } from 'mongoose';

export interface IVendor extends Document {
    name: string;
    upi_id?: string;
    bank_account?: string;
    ifsc?: string;
    is_active: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const VendorSchema: Schema = new Schema(
    {
        name: { type: String, required: true },
        upi_id: { type: String },
        bank_account: { type: String },
        ifsc: { type: String },
        is_active: { type: Boolean, default: true },
    },
    { timestamps: true }
);

export default mongoose.models.Vendor || mongoose.model<IVendor>('Vendor', VendorSchema);
