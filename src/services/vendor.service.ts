import dbConnect from '@/lib/db';
import Vendor from '@/models/Vendor';

export async function getVendors() {
    await dbConnect();
    return await Vendor.find({}).sort({ createdAt: -1 });
}

export async function createVendor(data: {
    name: string;
    upi_id?: string;
    bank_account?: string;
    ifsc?: string;
}) {
    await dbConnect();
    const vendor = new Vendor(data);
    await vendor.save();
    return vendor;
}
