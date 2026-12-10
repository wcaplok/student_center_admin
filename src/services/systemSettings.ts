export interface SystemSettings {
  tuitionMode: 'fixed_period' | 'per_session';
  salaryMode: 'hourly' | 'per_session';
}

export const systemSettingsPath = '/api/v1/system-settings';
