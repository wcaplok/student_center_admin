import { lazy } from 'react';
import { Navigate, type RouteObject } from 'react-router-dom';
import AuthGate, { HomeRedirect, RoleGuard } from '@/academic/AuthGate';
import AcademicLayout from '@/academic/AcademicLayout';
const Login = lazy(() => import('@/academic/Login'));
const Dashboard = lazy(() => import('@/academic/Dashboard'));
const Students = lazy(() => import('@/academic/Students'));
const MyProfile = lazy(() => import('@/academic/MyProfile'));
const Accounts = lazy(() => import('@/academic/Accounts'));
const SystemSettings = lazy(() => import('@/academic/SystemSettings'));
const Roles = lazy(() => import('@/academic/Roles'));
const Center = lazy(() => import('@/academic/Center'));
const LearningRequests = lazy(() => import('@/academic/LearningRequests'));
const Study = lazy(() => import('@/academic/Study'));
const Reports = lazy(() => import('@/academic/Reports'));
const Finance = lazy(() => import('@/academic/Finance'));
const AccountProfile = lazy(() => import('@/academic/AccountProfile'));
const NotFound = lazy(() => import('@/pages/Error/404'));
const routes: RouteObject[] = [
  { path: '/auth/login', element: <Login /> },
  { element: <AuthGate />, children: [{ path: '/', element: <AcademicLayout />, children: [
    { index: true, element: <HomeRedirect /> },
    { path: 'dashboard', element: <RoleGuard roles={['admin', 'teacher']}><Dashboard /></RoleGuard> },
    { path: 'students', element: <RoleGuard roles={['admin', 'teacher', 'manager', 'assistant', 'parent']}><Students /></RoleGuard> },
    { path: 'center', element: <RoleGuard roles={['admin', 'teacher', 'student', 'manager', 'assistant', 'parent']}><Center /></RoleGuard> },
    { path: 'learning-requests', element: <LearningRequests /> },
    { path: 'study', element: <Study /> },
    { path: 'reports', element: <Reports /> },
    { path: 'finance', element: <RoleGuard roles={['admin', 'manager', 'parent', 'student']}><Finance /></RoleGuard> },
    { path: 'my-profile', element: <RoleGuard roles={['student']}><MyProfile /></RoleGuard> },
    { path: 'system/user', element: <RoleGuard roles={['admin']}><Accounts /></RoleGuard> },
    { path: 'system/settings', element: <RoleGuard roles={['admin']}><SystemSettings /></RoleGuard> },
    { path: 'system/role', element: <RoleGuard roles={['admin']}><Roles /></RoleGuard> },
    { path: 'system', element: <Navigate to="/system/user" replace /> },
    { path: 'profile', element: <AccountProfile /> },
    { path: '*', element: <NotFound /> },
  ] }] },
];
export default routes;
