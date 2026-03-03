import { NextResponse } from 'next/server';
import { authorize } from '@/lib/auth';
import { getPayouts, createPayout } from '@/services/payout.service';

export async function GET(request: Request) {
    try {
        const user = await authorize(['OPS', 'FINANCE']);
        if (!user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status') || undefined;
        const vendorId = searchParams.get('vendorId') || undefined;

        const payouts = await getPayouts({ status, vendorId });
        return NextResponse.json(payouts);
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const user = await authorize(['OPS']);
        if (!user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const { vendor_id, amount, mode, note } = await request.json();

        if (!vendor_id || !amount || !mode) {
            return NextResponse.json({ message: 'Missing fields' }, { status: 400 });
        }

        if (amount <= 0) {
            return NextResponse.json({ message: 'Amount must be > 0' }, { status: 400 });
        }

        const payout = await createPayout({
            vendor_id,
            amount,
            mode,
            note,
            userId: user.userId,
        });

        return NextResponse.json(payout, { status: 201 });
    } catch (error) {
        console.error('Payout creation error:', error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
