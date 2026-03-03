import { NextResponse } from 'next/server';
import { authorize } from '@/lib/auth';
import { getPayoutById } from '@/services/payout.service';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const user = await authorize(['OPS', 'FINANCE']);
        if (!user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const { id } = await params;
        const result = await getPayoutById(id);

        if (!result) {
            return NextResponse.json({ message: 'Payout not found' }, { status: 404 });
        }

        return NextResponse.json(result);
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
