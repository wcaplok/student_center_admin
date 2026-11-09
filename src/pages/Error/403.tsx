import React from 'react'
import { Result, Button } from 'antd'
import { useNavigate } from 'react-router-dom'
import { StopOutlined } from '@ant-design/icons'
import type { RouteConfig } from '@/types/route'

// 路由配置
export const routeConfig: RouteConfig = {
    title: '403',
    icon: <StopOutlined />,
    layout: false,

    // hidden: true // 在菜单中隐藏
}

const Forbidden: React.FC = () => {
    const navigate = useNavigate()

    return (
        <Result
            status="403"
            title="403"
            subTitle="You do not have permission to access this page."
            extra={
                <Button type="primary" onClick={() => navigate('/')}>
                    Back to Home
                </Button>
            }
        />
    )
}

export default Forbidden