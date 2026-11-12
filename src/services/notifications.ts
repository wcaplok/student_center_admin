export type NotificationChannel = 'in_app' | 'zalo' | 'push';
export type EventSettings = Record<string, Record<NotificationChannel, boolean>>;
export interface NotificationItem { id: string; eventType?: string; message: string; createdAt: string; readAt: string | null }
export interface NotificationOptions {
  types: string[]; channels: NotificationChannel[]; capabilities: Record<NotificationChannel, string>;
  canManage: boolean; scopes: { id: string; name: string }[];
}
export interface NotificationPreferences { revision: number; events: EventSettings }
export interface NotificationPolicy extends NotificationPreferences {
  branchId: string | null; baseRevision: number; inherited: boolean;
  history: { id: string; changedBy: string; at: string; reason: string }[];
}
export interface NotificationDelivery {
  id: string; revision: number; channel: NotificationChannel; status: string; reason: string; updatedAt: string;
  studentName: string; recipientName: string; className: string; canRetry: boolean;
  event: { type: string; message: string; createdAt: string };
  attempts: { id: string; at: string; status: string; reason: string; operatorReason?: string }[];
}
export const notificationLabels: Record<string, string> = {
  attendance: 'Attendance', leave: 'Session leave', makeup: 'Makeup sessions', enrollment: 'Study breaks & withdrawal',
  homework: 'Homework', quiz: 'Quizzes', finance: 'Tuition & payments', general: 'Other updates',
};
