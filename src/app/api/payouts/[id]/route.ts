import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Payout from '@/models/Payout';
import PayoutAudit from '@/models/PayoutAudit';
import { authorize } from '@/lib/auth';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await authorize(['OPS', 'FINANCE']);
        if (!user) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        await dbConnect();
        const payout = await Payout.findById(id).populate('vendor_id');
        if (!payout) {
            return NextResponse.json({ message: 'Payout not found' }, { status: 404 });
        }

        const audits = await PayoutAudit.find({ payout_id: id })
            .populate('user_id', 'email role')
            .sort({ timestamp: -1 });

        return NextResponse.json({ payout, audits });
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
