import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Payout from '@/models/Payout';
import { authorize } from '@/lib/auth';
import { createAuditTrail } from '@/lib/audit';

export async function GET(request: Request) {
    try {
        const user = await authorize(['OPS', 'FINANCE']);
        if (!user) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const vendorId = searchParams.get('vendorId');

        const query: any = {};
        if (status) query.status = status;
        if (vendorId) query.vendor_id = vendorId;

        await dbConnect();
        const payouts = await Payout.find(query)
            .populate('vendor_id', 'name')
            .sort({ createdAt: -1 });

        return NextResponse.json(payouts);
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const user = await authorize(['OPS']);
        if (!user) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const { vendor_id, amount, mode, note } = await request.json();

        if (!vendor_id || !amount || !mode) {
            return NextResponse.json({ message: 'Missing fields' }, { status: 400 });
        }

        if (amount <= 0) {
            return NextResponse.json({ message: 'Amount must be > 0' }, { status: 400 });
        }

        await dbConnect();
        const payout = new Payout({
            vendor_id,
            amount,
            mode,
            note,
            status: 'Draft',
            created_by: user.userId,
        });

        await payout.save();
        await createAuditTrail(payout._id as string, user.userId, 'CREATED');

        return NextResponse.json(payout, { status: 201 });
    } catch (error) {
        console.error('Payout creation error:', error);
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
