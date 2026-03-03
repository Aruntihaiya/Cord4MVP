'use client';

import { useState, useEffect, use } from 'react';
import { useAuth } from '@/components/auth/AuthProvider';
import { useRouter } from 'next/navigation';
import {
    ArrowLeft,
    Clock,
    CheckCircle2,
    XCircle,
    FileText,
    Loader2,
    ShieldCheck,
    Send,
    AlertCircle,
    History,
    Calendar,
    CreditCard,
    User as UserIcon
} from 'lucide-react';

interface Audit {
    _id: string;
    action: string;
    user_id: { email: string, role: string };
    timestamp: string;
}

interface PayoutDetail {
    _id: string;
    vendor_id: { name: string, upi_id: string, bank_account: string, ifsc: string };
    amount: number;
    mode: string;
    status: string;
    note?: string;
    decision_reason?: string;
    createdAt: string;
}

export default function PayoutDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [data, setData] = useState<{ payout: PayoutDetail, audits: Audit[] } | null>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [showRejectForm, setShowRejectForm] = useState(false);
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        fetchPayout();
    }, [id]);

    const fetchPayout = async () => {
        try {
            const res = await fetch(`/api/payouts/${id}`);
            const d = await res.json();
            if (res.ok) setData(d);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleAction = async (action: 'submit' | 'approve' | 'reject') => {
        setActionLoading(true);
        try {
            const body = action === 'reject' ? { reason: rejectReason } : {};
            const res = await fetch(`/api/payouts/${id}/${action}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });
            if (res.ok) {
                setShowRejectForm(false);
                setRejectReason('');
                fetchPayout();
            } else {
                const error = await res.json();
                alert(error.message);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) return (
        <div className="flex justify-center items-center h-64">
            <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
        </div>
    );

    if (!data) return <div className="text-center py-20 text-gray-500">Payout not found.</div>;

    const { payout, audits } = data;

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Draft': return 'text-gray-600 bg-gray-100 border-gray-200';
            case 'Submitted': return 'text-blue-600 bg-blue-50 border-blue-200';
            case 'Approved': return 'text-green-600 bg-green-50 border-green-200';
            case 'Rejected': return 'text-red-600 bg-red-50 border-red-200';
            default: return 'text-gray-600 bg-gray-100';
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <button
                onClick={() => router.back()}
                className="inline-flex items-center text-sm font-semibold text-gray-500 hover:text-indigo-600 transition-colors group"
            >
                <ArrowLeft className="w-4 h-4 mr-1 group-hover:-translate-x-1 transition-transform" />
                Back to Payouts
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-8 py-6 border-b border-gray-50 flex justify-between items-center">
                            <h1 className="text-2xl font-black text-gray-900">Payout Details</h1>
                            <span className={`px-4 py-1.5 rounded-full text-sm font-bold border ${getStatusColor(payout.status)}`}>
                                {payout.status}
                            </span>
                        </div>

                        <div className="p-8 space-y-8">
                            <div className="grid grid-cols-2 gap-8">
                                <div>
                                    <label className="text-xs font-bold text-black uppercase tracking-widest block mb-2">Vendor Name</label>
                                    <p className="text-lg font-bold text-black">{payout.vendor_id.name}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-black uppercase tracking-widest block mb-2">Amount</label>
                                    <p className="text-2xl font-black text-indigo-600">₹{payout.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
                                </div>
                            </div>

                            <div className="bg-gray-50 rounded-xl p-6 grid grid-cols-2 gap-6 border border-gray-100">
                                <div>
                                    <label className="text-xs font-bold text-black uppercase tracking-widest block mb-2">Payment Mode</label>
                                    <div className="flex items-center font-bold text-black">
                                        <CreditCard className="w-4 h-4 mr-2 text-indigo-400" />
                                        {payout.mode}
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-black uppercase tracking-widest block mb-2">Requested On</label>
                                    <div className="flex items-center font-bold text-black">
                                        <Calendar className="w-4 h-4 mr-2 text-indigo-400" />
                                        {new Date(payout.createdAt).toLocaleDateString()}
                                    </div>
                                </div>
                            </div>

                            {payout.note && (
                                <div>
                                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest block mb-2">Note</label>
                                    <p className="text-gray-700 bg-blue-50/50 p-4 rounded-lg border border-blue-100/50 italic">"{payout.note}"</p>
                                </div>
                            )}

                            {payout.status === 'Rejected' && (
                                <div className="bg-red-50 border border-red-100 rounded-xl p-6">
                                    <div className="flex items-center text-red-800 font-bold mb-2">
                                        <XCircle className="w-5 h-5 mr-2" />
                                        Rejection Reason
                                    </div>
                                    <p className="text-red-700">{payout.decision_reason}</p>
                                </div>
                            )}
                        </div>

                        {/* Actions */}
                        <div className="px-8 py-6 bg-gray-50/50 border-t border-gray-100 flex flex-wrap gap-4">
                            {user?.role === 'OPS' && payout.status === 'Draft' && (
                                <button
                                    onClick={() => handleAction('submit')}
                                    disabled={actionLoading}
                                    className="inline-flex items-center px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition-all shadow-md active:scale-95 disabled:opacity-50"
                                >
                                    {actionLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Send className="w-5 h-5 mr-2" />}
                                    Submit Request
                                </button>
                            )}

                            {user?.role === 'FINANCE' && payout.status === 'Submitted' && !showRejectForm && (
                                <>
                                    <button
                                        onClick={() => handleAction('approve')}
                                        disabled={actionLoading}
                                        className="inline-flex items-center px-6 py-2.5 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-all shadow-md active:scale-95 disabled:opacity-50"
                                    >
                                        {actionLoading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <ShieldCheck className="w-5 h-5 mr-2" />}
                                        Approve Payment
                                    </button>
                                    <button
                                        onClick={() => setShowRejectForm(true)}
                                        className="inline-flex items-center px-6 py-2.5 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-all shadow-md active:scale-95"
                                    >
                                        <XCircle className="w-5 h-5 mr-2" />
                                        Reject
                                    </button>
                                </>
                            )}
                        </div>

                        {showRejectForm && (
                            <div className="px-8 py-8 border-t border-gray-200 animate-in slide-in-from-top-4 duration-300">
                                <label className="block text-sm font-bold text-gray-700 mb-2">Rejection Reason *</label>
                                <textarea
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition-all placeholder-gray-400 text-black"
                                    rows={4}
                                    placeholder="Explain why this request is being rejected..."
                                    value={rejectReason}
                                    onChange={(e) => setRejectReason(e.target.value)}
                                />
                                <div className="mt-4 flex space-x-4">
                                    <button
                                        onClick={() => handleAction('reject')}
                                        disabled={actionLoading || !rejectReason}
                                        className="px-6 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-all disabled:opacity-50"
                                    >
                                        Confirm Rejection
                                    </button>
                                    <button
                                        onClick={() => setShowRejectForm(false)}
                                        className="px-6 py-2 bg-gray-200 text-gray-700 font-bold rounded-lg hover:bg-gray-300 transition-all"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Sidebar: Audit Trail */}
                <div className="space-y-6">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-50 flex items-center bg-gray-50/50">
                            <History className="w-5 h-5 text-indigo-500 mr-2" />
                            <h2 className="font-bold text-black">Audit Trail</h2>
                        </div>
                        <div className="p-6">
                            <div className="flow-root">
                                <ul className="-mb-8">
                                    {audits.map((audit, idx) => (
                                        <li key={audit._id}>
                                            <div className="relative pb-8">
                                                {idx !== audits.length - 1 ? (
                                                    <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true" />
                                                ) : null}
                                                <div className="relative flex space-x-3">
                                                    <div>
                                                        <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white ${audit.action === 'APPROVED' ? 'bg-green-100 text-green-600' :
                                                            audit.action === 'REJECTED' ? 'bg-red-100 text-red-600' :
                                                                audit.action === 'SUBMITTED' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                                                            }`}>
                                                            {idx === 0 ? <Clock className="w-4 h-4 animate-pulse" /> : <FileText className="w-4 h-4" />}
                                                        </span>
                                                    </div>
                                                    <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                                                        <div>
                                                            <p className="text-sm font-bold text-black">{audit.action}</p>
                                                            <div className="flex items-center text-xs text-black mt-1 uppercase font-semibold">
                                                                <UserIcon className="w-3 h-3 mr-1" />
                                                                {audit.user_id.role}: {audit.user_id.email}
                                                            </div>
                                                        </div>
                                                        <div className="text-right text-xs whitespace-nowrap text-gray-400 font-medium">
                                                            {new Date(audit.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                            <div className="mt-1">{new Date(audit.timestamp).toLocaleDateString([], { day: '2-digit', month: 'short' })}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
