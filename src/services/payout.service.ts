import dbConnect from '@/lib/db';
import Payout from '@/models/Payout';
import PayoutAudit, { AuditAction } from '@/models/PayoutAudit';
import { createAuditTrail } from '@/lib/audit';

export async function getPayouts(filters: { status?: string; vendorId?: string }) {
    await dbConnect();
    const query: any = {};
    if (filters.status) query.status = filters.status;
    if (filters.vendorId) query.vendor_id = filters.vendorId;

    return await Payout.find(query)
        .populate('vendor_id', 'name')
        .sort({ createdAt: -1 });
}

export async function getPayoutById(id: string) {
    await dbConnect();
    const payout = await Payout.findById(id).populate('vendor_id');
    if (!payout) return null;

    const audits = await PayoutAudit.find({ payout_id: id })
        .populate('user_id', 'email role')
        .sort({ timestamp: -1 });

    return { payout, audits };
}

export async function createPayout(data: {
    vendor_id: string;
    amount: number;
    mode: string;
    note?: string;
    userId: string;
}) {
    await dbConnect();
    const payout = new Payout({
        ...data,
        status: 'Draft',
        created_by: data.userId,
    });

    await payout.save();
    await createAuditTrail(payout._id as string, data.userId, 'CREATED');

    return payout;
}

export async function updatePayoutStatus(id: string, userId: string, status: string, action: AuditAction, reason?: string) {
    await dbConnect();
    const payout = await Payout.findById(id);
    if (!payout) return null;

    payout.status = status;
    if (reason) payout.decision_reason = reason;
    await payout.save();

    await createAuditTrail(id, userId, action, reason);
    return payout;
}
