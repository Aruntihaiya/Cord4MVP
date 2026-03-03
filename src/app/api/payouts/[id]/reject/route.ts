import { NextResponse } from 'next/server';
import { authorize } from '@/lib/auth';
import { updatePayoutStatus, getPayoutById } from '@/services/payout.service';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await authorize(['FINANCE']);
        if (!user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const { id } = await params;
        const { reason } = await request.json();

        if (!reason) {
            return NextResponse.json({ message: 'Reason is mandatory for rejection' }, { status: 400 });
        }

        const result = await getPayoutById(id);

        if (!result) return NextResponse.json({ message: 'Payout not found' }, { status: 404 });
        if (result.payout.status !== 'Submitted') {
            return NextResponse.json({ message: 'Only Submitted payouts can be rejected' }, { status: 400 });
        }

        const updated = await updatePayoutStatus(id, user.userId, 'Rejected', 'REJECTED', reason);
        return NextResponse.json(updated);
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
