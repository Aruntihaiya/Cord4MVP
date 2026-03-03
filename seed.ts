import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './src/models/User';
import Vendor from './src/models/Vendor';
import Payout from './src/models/Payout';
import PayoutAudit from './src/models/PayoutAudit';
import dbConnect from './src/lib/db';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

async function seed() {
    await dbConnect();

    // 1. Clear current database for a fresh start (optional, but recommended for testing)
    // await User.deleteMany({});
    // await Vendor.deleteMany({});
    // await Payout.deleteMany({});
    // await PayoutAudit.deleteMany({});

    console.log('--- SEEDING SYSTEM ---');

    // 2. Initial Users
    const usersData = [
        { email: 'ops@demo.com', password: 'ops123', role: 'OPS' },
        { email: 'finance@demo.com', password: 'fin123', role: 'FINANCE' },
    ];

    const dbUsers = [];
    for (const userData of usersData) {
        let user = await User.findOne({ email: userData.email });
        if (!user) {
            const hashedPassword = await bcrypt.hash(userData.password, 10);
            user = new User({ ...userData, password: hashedPassword });
            await user.save();
            console.log(`- Created User: ${userData.email} (${userData.role})`);
        } else {
            console.log(`- User already exists: ${userData.email}`);
        }
        dbUsers.push(user);
    }

    const opsUser = dbUsers.find(u => u.role === 'OPS');

    // 3. Mock Vendors
    const vendorsData = [
        { name: 'Amazon Web Services', upi_id: 'aws@icici', is_active: true },
        { name: 'Zomato Operations', bank_account: '9876543210', ifsc: 'HDFC0001', is_active: true },
        { name: 'Swiggy Logistics', upi_id: 'swiggy@kotak', is_active: true },
    ];

    const dbVendors = [];
    for (const vData of vendorsData) {
        let vendor = await Vendor.findOne({ name: vData.name });
        if (!vendor) {
            vendor = new Vendor(vData);
            await vendor.save();
            console.log(`- Created Vendor: ${vData.name}`);
        }
        dbVendors.push(vendor);
    }

    // 4. Mock Payouts and Audits
    const payoutsData = [
        { vendor: dbVendors[0]._id, amount: 1540.50, mode: 'UPI', status: 'Draft', note: 'Monthly Server Costs' },
        { vendor: dbVendors[1]._id, amount: 25000, mode: 'NEFT', status: 'Submitted', note: 'Kitchen Operations' },
        { vendor: dbVendors[2]._id, amount: 890, mode: 'UPI', status: 'Approved', note: 'Delivery Incentives' },
    ];

    for (const pData of payoutsData) {
        const existingPayout = await Payout.findOne({ vendor_id: pData.vendor, amount: pData.amount });
        if (!existingPayout) {
            const payout = new Payout({
                vendor_id: pData.vendor,
                amount: pData.amount,
                mode: pData.mode,
                status: pData.status,
                note: pData.note,
                created_by: opsUser._id,
            });
            await payout.save();

            // Create Audit Trail for each status
            const audit = new PayoutAudit({
                payout_id: payout._id,
                action: 'CREATED',
                user_id: opsUser._id,
                timestamp: new Date()
            });
            await audit.save();

            if (pData.status === 'Submitted' || pData.status === 'Approved') {
                const submitAudit = new PayoutAudit({
                    payout_id: payout._id,
                    action: 'SUBMITTED',
                    user_id: opsUser._id,
                    timestamp: new Date()
                });
                await submitAudit.save();
            }

            console.log(`- Created Payout: ${pData.amount} [${pData.status}]`);
        }
    }

    console.log('--- SEED COMPLETED ---');
    process.exit(0);
}

seed().catch((err) => {
    console.error(err);
    process.exit(1);
});
