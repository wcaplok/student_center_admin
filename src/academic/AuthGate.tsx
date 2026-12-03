import { useTranslation } from 'react-i18next';
import { useEffect, useState } from 'react';
import { Button, Result, Spin } from 'antd';
import { Navigate, Outlet, useNavigate } from 'react-router-dom';
import { observer } from 'mobx-react-lite';
import { useStore } from '@/store';
import { authStorage } from '@/utils/storage/authStorage';
import { api, ApiError, errorMessage } from '@/services/academic';
import type { UserInfo } from '@/services/auth';
import type { Role } from '@/services/academic';

export const HomeRedirect = observer(function HomeRedirect() {
  const { UserStore } = useStore();
  return <Navigate to={UserStore.hasRole('student') ? '/my-profile' : UserStore.hasAnyRole(['admin', 'teacher']) ? '/dashboard' : '/center'} replace />;
});
export const RoleGuard = observer(function RoleGuard({ roles, children }: { roles: Role[]; children: React.ReactNode }) {
  const { t: translate } = useTranslation();
  const { UserStore } = useStore();
  const navigate = useNavigate();
  if (!UserStore.hasAnyRole(roles)) return <Result status="403" title={translate("Access denied")} subTitle={translate("Your role does not have access to this page.")} extra={<Button type="primary" onClick={() => navigate('/')}>{translate("Go to my home")}</Button>} />;
  return <>{children}</>;
});
export default observer(function AuthGate() {
  const { t: translate } = useTranslation();
  const { UserStore } = useStore();
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [revision, setRevision] = useState(0);
  const token = authStorage.getToken();
  useEffect(() => {
    if (!token) return;
    let disposed = false;
    let request: AbortController | undefined;
    const signOut = () => { UserStore.clearUserInfo(); navigate('/auth/login', { replace: true }); };
    const verify = async () => {
      request?.abort(); const controller = new AbortController(); request = controller;
      try {
        const current = await api<UserInfo>('/api/auth/me', { signal: controller.signal });
        if (!disposed && !controller.signal.aborted) { UserStore.setUserInfo({ ...current, accessToken: token }); setError(''); setReady(true); }
      } catch (error) {
        if (disposed || controller.signal.aborted) return;
        if (error instanceof ApiError && error.status === 401) signOut(); else setError(errorMessage(error));
      }
    };
    verify(); window.addEventListener('session-expired', signOut); window.addEventListener('focus', verify);
    return () => { disposed = true; request?.abort(); window.removeEventListener('session-expired', signOut); window.removeEventListener('focus', verify); };
  }, [token, revision, navigate, UserStore]);
  if (!token) return <Navigate to="/auth/login" replace />;
  if (error) return <Result status="warning" title={translate("Unable to connect to the API")} subTitle={translate(error)} extra={<Button onClick={() => { setError(''); setRevision(x => x + 1); }}>{translate("Retry")}</Button>} />;
  if (!ready) return <div className="academic-loading"><Spin size="large" /></div>;
  return <Outlet />;
});
