import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Vendor from '@/models/Vendor';
import { authorize } from '@/lib/auth';

export async function GET() {
    try {
        const user = await authorize(['OPS', 'FINANCE']);
        if (!user) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        await dbConnect();
        const vendors = await Vendor.find({}).sort({ createdAt: -1 });

        return NextResponse.json(vendors);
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

        const { name, upi_id, bank_account, ifsc } = await request.json();

        if (!name) {
            return NextResponse.json({ message: 'Name is required' }, { status: 400 });
        }

        await dbConnect();
        const vendor = new Vendor({
            name,
            upi_id,
            bank_account,
            ifsc,
        });

        await vendor.save();

        return NextResponse.json(vendor, { status: 201 });
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
