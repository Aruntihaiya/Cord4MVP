import PayoutAudit, { AuditAction } from '@/models/PayoutAudit';

export async function createAuditTrail(payoutId: string, userId: string, action: AuditAction, details?: string) {
    try {
        const audit = new PayoutAudit({
            payout_id: payoutId,
            user_id: userId,
            action: action,
            details: details,
            timestamp: new Date()
        });
        await audit.save();
    } catch (error) {
        console.error('Audit Trail Error:', error);
    }
}
