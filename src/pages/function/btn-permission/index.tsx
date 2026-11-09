// 按钮权限
import React, { useState, useEffect } from 'react'
import { Button, Card, Space, Select, message, Row, Col, Divider, Alert } from 'antd'
import { EditOutlined, DeleteOutlined, PlusOutlined, SettingOutlined, DownloadOutlined } from '@ant-design/icons'
import Permission from '@/components/Permission'
import { useStore } from '@/store'
import { observer } from 'mobx-react-lite'

const { Option } = Select

export default observer(function BtnPermission() {
    const { UserStore } = useStore()
    const [currentRole, setCurrentRole] = useState('admin')

    // 模拟不同角色的选项
    const roleOptions = [
        { label: 'Administrator', value: 'admin', desc: 'Has all permissions' },
        { label: 'Standard User', value: 'user', desc: 'Can create and edit' },
        { label: 'Guest', value: 'guest', desc: 'Can view only' }
    ]

    // 初始化和切换角色时设置权限
    useEffect(() => {
        UserStore.setDemoPermissions(currentRole);
    }, [currentRole]);

    // 在组件卸载时恢复用户信息
    useEffect(() => {
        return () => {
            UserStore.restoreUserInfo();
        }
    }, []);

    const handleRoleChange = (value: string) => {
        setCurrentRole(value)
        message.success(`Switched to ${roleOptions.find(role => role.value === value)?.label} role`)
    }

    // 重置用户信息的处理函数
    const handleReset = () => {
        UserStore.restoreUserInfo();
        setCurrentRole('admin');
        message.success('User information reset');
    }

    const currentRoleInfo = roleOptions.find(role => role.value === currentRole)
    return (
        <div >
            <Card title="Button Permissions Demo">
                <Alert
                    message="About This Demo"
                    description={
                        <div>
                            <p>Current user role:{UserStore.userRoles[0] === 'admin' ? 'Administrator' : UserStore.userRoles[0] === 'user' ? 'Standard User' : 'Guest'}</p>
                            <p>Role description:{currentRoleInfo?.desc}</p>
                            <p>Current permission codes:{JSON.stringify(UserStore.userInfo?.permissions['/function/btn-permission'])}</p>
                            <p className="text-red-500">Permission changes are for demonstration only. In production, permissions should be controlled by the backend.</p>
                        </div>
                    }
                    type="info"
                    showIcon
                    className="mb-4"
                />

                <div className="mb-4 flex items-center">
                    <span className="mr-2">Switch role:</span>
                    <Select
                        value={currentRole}
                        onChange={handleRoleChange}
                        style={{ width: 120 }}
                        className="mr-4"
                    >
                        {roleOptions.map(role => (
                            <Option key={role.value} value={role.value}>
                                {role.label}
                            </Option>
                        ))}
                    </Select>
                    <Button onClick={handleReset}>Reset</Button>
                </div>

                <Space direction="vertical" style={{ width: '100%' }}>
                    {/* 基础操作按钮组 */}
                    <Card title="Basic Actions" size="small">
                        <Space wrap>
                            <Permission permissions={['create']}>
                                <Button type="primary" icon={<PlusOutlined />}>
                                    Create
                                </Button>
                            </Permission>

                            <Permission permissions={['edit']}>
                                <Button icon={<EditOutlined />}>
                                    Edit
                                </Button>
                            </Permission>

                            <Permission permissions="delete">
                                <Button danger icon={<DeleteOutlined />}>
                                    Delete
                                </Button>
                            </Permission>
                        </Space>
                    </Card>

                    {/* 组合权限按钮 */}
                    <Card title="Combined Permissions" size="small">
                        <Space wrap>
                            <Permission permissions={['edit', 'delete']} mode="every">
                                <Button type="primary" icon={<SettingOutlined />}>
                                    Advanced Action (requires edit and delete permissions)
                                </Button>
                            </Permission>

                            <Permission permissions={['edit', 'create']} mode="some">
                                <Button icon={<DownloadOutlined />}>
                                    Export (requires edit or create permission)
                                </Button>
                            </Permission>
                        </Space>
                    </Card>

                    {/* 角色权限按钮 */}
                    <Card title="Role Permissions" size="small">
                        <Space wrap>
                            <Permission roles="admin">
                                <Button type="primary" danger>
                                    Administrator Only
                                </Button>
                            </Permission>

                            <Permission roles={['admin', 'user']}>
                                <Button type="dashed">
                                    Visible to Administrators and Users
                                </Button>
                            </Permission>
                        </Space>
                    </Card>

                    {/* 角色和权限组合 */}
                    <Card title="Roles and Permissions" size="small">
                        <Space wrap>
                            <Permission roles="admin" permissions="super_action">
                                <Button type="primary">
                                    Super Action (administrator with super_action permission)
                                </Button>
                            </Permission>

                            <Permission
                                roles={['admin', 'user']}
                                permissions={['edit', 'delete']}
                                mode="every"
                            >
                                <Button>
                                    Special Action (administrator or user with edit and delete permissions)
                                </Button>
                            </Permission>
                        </Space>
                    </Card>

                    {/* 带有 fallback 的示例 */}
                    <Card title="Button with Fallback" size="small">
                        <Permission
                            permissions={['special_action']}
                            fallback={
                                <Button type="dashed" disabled>
                                    You do not have permission to view this
                                </Button>
                            }
                        >
                            <Button type="primary">
                                Special Feature
                            </Button>
                        </Permission>
                    </Card>
                </Space>
            </Card>
        </div>
    )
})

export const routeConfig = {
    title: 'route.function.btn-permission',
    sort: 1,
}