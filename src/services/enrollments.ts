export interface EnrollmentChange { requestId: string; type: 'pause' | 'withdraw'; effectiveDate: string; resumeDate: string | null }
export interface Enrollment {
  id: string; classId: string; studentId: string; active: boolean; status: 'active' | 'paused' | 'withdrawn' | 'archived';
  joinedAt?: string; lifecycle?: EnrollmentChange[];
}
export const centerToday = () => {
  const parts = new Intl.DateTimeFormat('en', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type)?.value).join('-');
};
export const canAttendSession = (enrollment: Enrollment, startsAt: string) => {
  const at = Date.parse(startsAt);
  return enrollment.active && (!enrollment.joinedAt || Date.parse(enrollment.joinedAt) <= at) &&
    !(enrollment.lifecycle ?? []).some(change => at >= Date.parse(change.effectiveDate + 'T00:00:00+07:00') &&
      (change.type === 'withdraw' || at < Date.parse(change.resumeDate + 'T00:00:00+07:00')));
};
