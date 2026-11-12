export interface BillingPlan {
  id: string; revision: number; classId: string; className: string; name: string;
  mode: 'fixed_period' | 'per_session'; rate: number; active: boolean;
}
export interface BillingDiscount { studentId: string; amount: number; reason: string }
export interface BillingItem {
  studentId: string; studentName: string; units: number; baseAmount: number; discount: number;
  discountReason: string; amount: number; status: string; reason: string; manualChargeIds: string[]; chargeId?: string; sessionDetails: { id: string; startsAt: string }[]; eligibilityAsOf: string | null;
}
export interface BillingPreview {
  planId: string; classId: string; className: string; planName: string; planRevision: number;
  mode: 'fixed_period' | 'per_session'; rate: number; periodStart: string; periodEnd: string; dueDate: string;
  discounts: BillingDiscount[]; fingerprint: string; chargeCount: number; waivedCount: number; total: number; items: BillingItem[];
}
export interface BillingRun extends BillingPreview { id: string; createdAt: string; createdBy: string; chargeIds: string[] }
