import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Payout from '@/models/Payout';
import { authorize } from '@/lib/auth';
import { createAuditTrail } from '@/lib/audit';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await authorize(['FINANCE']);
        if (!user) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const { id } = await params;

        await dbConnect();
        const payout = await Payout.findById(id);
        if (!payout) {
            return NextResponse.json({ message: 'Payout not found' }, { status: 404 });
        }

        if (payout.status !== 'Submitted') {
            return NextResponse.json({ message: 'Only Submitted payouts can be approved' }, { status: 400 });
        }

        payout.status = 'Approved';
        await payout.save();
        await createAuditTrail(id, user.userId, 'APPROVED');

        return NextResponse.json(payout);
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
