import { NextResponse } from 'next/server';
import { authorize } from '@/lib/auth';
import { getVendors, createVendor } from '@/services/vendor.service';

export async function GET() {
    try {
        const user = await authorize(['OPS', 'FINANCE']);
        if (!user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const vendors = await getVendors();
        return NextResponse.json(vendors);
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const user = await authorize(['OPS']);
        if (!user) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });

        const { name, upi_id, bank_account, ifsc } = await request.json();

        if (!name) {
            return NextResponse.json({ message: 'Name is required' }, { status: 400 });
        }

        const vendor = await createVendor({ name, upi_id, bank_account, ifsc });
        return NextResponse.json(vendor, { status: 201 });
    } catch (error) {
        return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
    }
}
