import { MenuProps } from 'antd'
import { useStore } from '@/store'
import { useState } from 'react'
import {
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  FullscreenOutlined,
  FullscreenExitOutlined,
  BellOutlined,
  SearchOutlined,
  GlobalOutlined,
} from '@ant-design/icons'
import React from 'react'
import { authService } from '../../services/auth'
import { useNavigate } from 'react-router-dom'
import { useLocale } from '@/hooks/useLocale'
import { roleLabels, type Role } from '@/services/academic'

export interface ActionItem {
  key: string
  icon: React.ReactNode
  label: string
  badge?: number
  onClick?: () => void
}

export const useUserActions = () => {
  const { UserStore, ConfigStore } = useStore()
  const [isFullscreen, setIsFullscreen] = useState(false)
  const navigate = useNavigate()
  const { t } = useLocale()

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  // 用户菜单项
  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: t('My account')
    },
    {
      type: 'divider'
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: t('Sign out')
    }
  ]

  // 语言选项
  const languageItems: MenuProps['items'] = [
    {
      key: 'en-US',
      label: t('common.language.en')
    },
    { key: 'vi-VN', label: 'Tiếng Việt' }
  ]

  // 用户菜单点击处理
  const handleUserMenuClick: MenuProps['onClick'] = async({ key }) => {
    if (key === 'logout') {
      try {
        await authService.logout();
      } catch (error) {
        console.error('Logout failed:', error);
      } finally {
        UserStore.clearUserInfo();
        navigate('/auth/login', { replace: true });
      }
    } else if (key === 'profile') {
      navigate('/profile');
    }
  }

  // 功能按钮列表
  const actionItems: ActionItem[] = [
    {
      key: 'search',
      icon: <SearchOutlined className="text-gray-600 dark:text-gray-300" />,
      label: t('common.search'),
      onClick: () => ConfigStore.toggleSearchVisible(true)
    },
    {
      key: 'fullscreen',
      icon: isFullscreen ?
        <FullscreenExitOutlined className="text-gray-600 dark:text-gray-300" /> :
        <FullscreenOutlined className="text-gray-600 dark:text-gray-300" />,
      label: isFullscreen ? t('common.exitFullscreen') : t('common.fullscreen'),
      onClick: toggleFullscreen
    },
    {
      key: 'language',
      icon: <GlobalOutlined className="text-gray-600 dark:text-gray-300" />,
      label: t('common.languageSwitch')
    },
    {
      key: 'settings',
      icon: <SettingOutlined className="text-gray-600 dark:text-gray-300" />,
      label: t('common.settings'),
      onClick: () => ConfigStore.toggleVisible('setting')
    }
  ]

  // 用户信息
  const userInfo = {
    username: UserStore.userInfo?.username || t('user.defaultName'),
    email: UserStore.userInfo?.email || 'user@example.com',
    avatar: UserStore.userInfo?.avatar,
    role: roleLabels[UserStore.userInfo?.roles[0] as Role] || ''
  }

  return {
    actionItems,
    userMenuItems,
    languageItems,
    handleUserMenuClick,
    userInfo
  }
}

export default useUserActions
