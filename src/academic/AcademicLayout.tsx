import { useLayoutEffect, useMemo, useRef } from 'react';
import { DashboardOutlined, LockOutlined, ReadOutlined, SettingOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons';
import { observer } from 'mobx-react-lite';
import { useLocation } from 'react-router-dom';
import { runInAction } from 'mobx';
import OriginalLayout from '@/layout';
import { useStore } from '@/store';
import type { CoRouteObject } from '@/types/route';

// Keep the original theme, menus, tabs, search, and settings. Navigation is
// built only from the signed-in role; page guards and the API remain authoritative.
export default observer(function AcademicLayout() {
  const { UserStore, MenuStore, ConfigStore } = useStore();
  const location = useLocation();
  const role = UserStore.userInfo?.roles[0];
  const identity = `${UserStore.userInfo?.id}:${role}`;
  const previousIdentity = useRef('');
  const navigation = useMemo<CoRouteObject[]>(() => role === 'student' ? [
    { path: '/my-profile', meta: { title: 'My student profile', icon: <ReadOutlined /> } },
    { path: '/center', meta: { title: 'Learning center', icon: <TeamOutlined /> } },
    { path: '/learning-requests', meta: { title: 'Leave & makeup', icon: <ReadOutlined /> } },
    { path: '/reports', meta: { title: 'Reports', icon: <ReadOutlined /> } },
    { path: '/study', meta: { title: 'Assignments & quizzes', icon: <ReadOutlined /> } },
    { path: '/finance', meta: { title: 'Tuition & payments', icon: <ReadOutlined /> } },
  ] : [
    ...(['admin', 'teacher'].includes(role || '') ? [{ path: '/dashboard', meta: { title: 'Overview', icon: <DashboardOutlined /> } }] : []),
    { path: '/students', meta: { title: role === 'parent' ? 'My children' : 'Students', icon: <TeamOutlined /> } },
    { path: '/center', meta: { title: 'Learning center', icon: <ReadOutlined /> } },
    { path: '/learning-requests', meta: { title: 'Leave & makeup', icon: <ReadOutlined /> } },
    { path: '/reports', meta: { title: 'Reports', icon: <ReadOutlined /> } },
    { path: '/study', meta: { title: 'Assignments & quizzes', icon: <ReadOutlined /> } },
    ...(['admin', 'manager', 'parent'].includes(role || '') ? [{ path: '/finance', meta: { title: 'Tuition & payments', icon: <ReadOutlined /> } }] : []),
    ...(role === 'admin' ? [{ path: '/system', meta: { title: 'Administration', icon: <SettingOutlined /> }, children: [
      { path: '/system/user', meta: { title: 'Accounts & access', icon: <UserOutlined /> } },
      { path: '/system/settings', meta: { title: 'System settings', icon: <SettingOutlined /> } },
      { path: '/system/role', meta: { title: 'Roles & permissions', icon: <LockOutlined /> } },
    ] }] : []),
  ], [role]);
  useLayoutEffect(() => {
    runInAction(() => {
      MenuStore.routeList = [];
      MenuStore.initRoutesAndMenu({ root: true, children: navigation });
      UserStore.setAllRoutes(navigation);
      const allowed = [...MenuStore.routeList, '/profile'];
      if (previousIdentity.current !== identity) {
        MenuStore.resetTags(); MenuStore.selectedKeys = []; MenuStore.openKeys = [];
        ConfigStore.drawerVisible = false; ConfigStore.searchVisible = false; ConfigStore.settingDrawerVisible = false;
        previousIdentity.current = identity;
      }
      MenuStore.visitedTags = MenuStore.visitedTags.filter(tag => allowed.includes(tag.path));
      if (allowed.includes(location.pathname)) {
        MenuStore.setSelectedKeys([location.pathname]);
        if (location.pathname === '/profile') MenuStore.addTag({ path: '/profile', title: 'My account' });
      } else MenuStore.ensureSelectedKeys();
    });
  }, [navigation, identity, location.pathname, UserStore, MenuStore, ConfigStore]);
  return <div className="original-student-shell"><OriginalLayout /></div>;
});
