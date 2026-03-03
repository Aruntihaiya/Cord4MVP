'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import Link from 'next/link';
import {
    Plus,
    Loader2,
    Filter,
    CreditCard,
    ChevronRight,
    TrendingUp,
    Clock,
    CheckCircle2,
    XCircle,
    FileText
} from 'lucide-react';

interface Payout {
    _id: string;
    vendor_id: { _id: string; name: string };
    amount: number;
    mode: string;
    status: string;
    createdAt: string;
}

interface Vendor {
    _id: string;
    name: string;
}

export default function PayoutsPage() {
    const [payouts, setPayouts] = useState<Payout[]>([]);
    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [vendorFilter, setVendorFilter] = useState('');
    const [showForm, setShowForm] = useState(false);
    const { user } = useAuth();

    // Create Payout Form States
    const [selectedVendor, setSelectedVendor] = useState('');
    const [amount, setAmount] = useState('');
    const [mode, setMode] = useState('UPI');
    const [note, setNote] = useState('');
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchPayouts();
        fetchVendors();
    }, [statusFilter, vendorFilter]);

    const fetchPayouts = async () => {
        try {
            setLoading(true);
            const query = new URLSearchParams();
            if (statusFilter) query.append('status', statusFilter);
            if (vendorFilter) query.append('vendorId', vendorFilter);

            const res = await fetch(`/api/payouts?${query.toString()}`);
            const data = await res.json();
            if (res.ok) setPayouts(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchVendors = async () => {
        try {
            const res = await fetch('/api/vendors');
            const data = await res.json();
            if (res.ok) setVendors(data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreatePayout = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const res = await fetch('/api/payouts', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ vendor_id: selectedVendor, amount: Number(amount), mode, note }),
            });
            if (res.ok) {
                setShowForm(false);
                setSelectedVendor('');
                setAmount('');
                setNote('');
                fetchPayouts();
            }
        } catch (err) {
            console.error(err);
        } finally {
            setSubmitting(false);
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Draft': return 'bg-gray-100 text-gray-800 border-gray-200';
            case 'Submitted': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'Approved': return 'bg-green-100 text-green-800 border-green-200';
            case 'Rejected': return 'bg-red-100 text-red-800 border-red-200';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'Draft': return <FileText className="w-3 h-3 mr-1" />;
            case 'Submitted': return <Clock className="w-3 h-3 mr-1" />;
            case 'Approved': return <CheckCircle2 className="w-3 h-3 mr-1" />;
            case 'Rejected': return <XCircle className="w-3 h-3 mr-1" />;
            default: return null;
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div>
                    <h1 className="text-2xl font-bold text-black">Payout Requests</h1>
                    <p className="text-sm text-black mt-1">Track and manage your organization's disbursements</p>
                </div>
                {user?.role === 'OPS' && (
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="w-full md:w-auto inline-flex items-center justify-center px-6 py-2.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-all shadow-md active:scale-95"
                    >
                        {showForm ? 'Cancel' : (
                            <>
                                <Plus className="w-5 h-5 mr-2" />
                                New Payout
                            </>
                        )}
                    </button>
                )}
            </div>

            {showForm && (
                <form onSubmit={handleCreatePayout} className="bg-white p-8 rounded-xl shadow-lg border border-indigo-100 animate-in fade-in slide-in-from-top-4 duration-300">
                    <div className="flex items-center mb-6">
                        <TrendingUp className="w-6 h-6 text-indigo-500 mr-2" />
                        <h2 className="text-xl font-bold text-gray-800">Create Payout Request</h2>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        <div className="space-y-1">
                            <label className="block text-sm font-semibold text-black">Vendor *</label>
                            <select
                                required
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-gray-50 text-black"
                                value={selectedVendor}
                                onChange={(e) => setSelectedVendor(e.target.value)}
                            >
                                <option value="">Select Vendor</option>
                                {vendors.map(v => <option key={v._id} value={v._id}>{v.name}</option>)}
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="block text-sm font-semibold text-black">Amount (INR) *</label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-medium">₹</span>
                                <input
                                    type="number"
                                    required
                                    min="0.01"
                                    step="0.01"
                                    className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-black"
                                    placeholder="0.00"
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="space-y-1">
                            <label className="block text-sm font-semibold text-black">Mode *</label>
                            <select
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-gray-50 text-black"
                                value={mode}
                                onChange={(e) => setMode(e.target.value)}
                            >
                                <option value="UPI">UPI</option>
                                <option value="IMPS">IMPS</option>
                                <option value="NEFT">NEFT</option>
                            </select>
                        </div>
                        <div className="space-y-1">
                            <label className="block text-sm font-semibold text-black">Note</label>
                            <input
                                type="text"
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all text-black"
                                placeholder="Purpose..."
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="mt-8 flex justify-end">
                        <button
                            type="submit"
                            disabled={submitting}
                            className="px-8 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-md flex items-center"
                        >
                            {submitting ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                            Create Draft
                        </button>
                    </div>
                </form>
            )}

            {/* Filters */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex flex-wrap items-center gap-4">
                <div className="flex items-center text-black font-bold text-sm mr-2">
                    <Filter className="w-4 h-4 mr-2" />
                    FILTERS:
                </div>
                <select
                    className="px-4 py-2 text-sm text-black border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50/50"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="">All Statuses</option>
                    <option value="Draft">Draft</option>
                    <option value="Submitted">Submitted</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                </select>
                <select
                    className="px-4 py-2 text-sm text-black border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-gray-50/50"
                    value={vendorFilter}
                    onChange={(e) => setVendorFilter(e.target.value)}
                >
                    <option value="">All Vendors</option>
                    {vendors.map(v => <option key={v._id} value={v._id}>{v.name}</option>)}
                </select>
                {(statusFilter || vendorFilter) && (
                    <button
                        onClick={() => { setStatusFilter(''); setVendorFilter(''); }}
                        className="text-sm text-indigo-600 font-medium hover:underline px-2"
                    >
                        Clear Filters
                    </button>
                )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50/80">
                                <tr>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-black uppercase tracking-widest">Vendor</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-black uppercase tracking-widest">Amount</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-black uppercase tracking-widest">Mode</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-black uppercase tracking-widest">Status</th>
                                    <th className="px-6 py-4 text-left text-xs font-bold text-black uppercase tracking-widest">Created On</th>
                                    <th className="relative px-6 py-4">
                                        <span className="sr-only">Actions</span>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-100">
                                {payouts.map((payout) => (
                                    <tr key={payout._id} className="group hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-bold text-black">{payout.vendor_id?.name || 'Unknown Vendor'}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm font-black text-black">₹{payout.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center text-xs font-semibold text-gray-500">
                                                <CreditCard className="w-3 h-3 mr-1.5 text-gray-400" />
                                                {payout.mode}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2.5 py-1 inline-flex items-center text-xs font-bold rounded-full border ${getStatusColor(payout.status)}`}>
                                                {getStatusIcon(payout.status)}
                                                {payout.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs font-medium text-black">
                                            {new Date(payout.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <Link
                                                href={`/payouts/${payout._id}`}
                                                className="text-indigo-600 hover:text-indigo-900 bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors inline-flex items-center group-hover:bg-indigo-100"
                                            >
                                                Details
                                                <ChevronRight className="w-4 h-4 ml-1" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {payouts.length === 0 && (
                            <div className="text-center py-20">
                                <div className="text-gray-400 mb-2">No payout requests found matching your filters.</div>
                                {user?.role === 'OPS' && (
                                    <button onClick={() => setShowForm(true)} className="text-indigo-600 font-bold hover:underline">Create your first payout</button>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
