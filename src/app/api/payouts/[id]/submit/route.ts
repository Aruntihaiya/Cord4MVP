import { NextResponse } from 'next/server';
import { authorize } from '@/lib/auth';
import { updatePayoutStatus, getPayoutById } from '@/services/payout.service';

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await authorize(['OPS']);
        if (!user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const { id } = await params;
        const result = await getPayoutById(id);

        if (!result) return NextResponse.json({ message: 'Payout not found' }, { status: 404 });
        if (result.payout.status !== 'Draft') {
            return NextResponse.json({ message: 'Only Draft payouts can be submitted' }, { status: 400 });
        }

        const updated = await updatePayoutStatus(id, user.userId, 'Submitted', 'SUBMITTED');
        return NextResponse.json(updated);
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
