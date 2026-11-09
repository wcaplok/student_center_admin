import React from 'react'
import { Result, Button } from 'antd'
import { useNavigate } from 'react-router-dom'
import { WarningOutlined } from '@ant-design/icons'
import type { RouteConfig } from '@/types/route'

// 路由配置
export const routeConfig: RouteConfig = {
    title: '404',
    icon: <WarningOutlined />,
    layout: false,

    // hidden: true // 在菜单中隐藏
}

const NotFound: React.FC = () => {
    const navigate = useNavigate()

    return (
        <Result
            status="404"
            title="404"
            subTitle="The page you requested does not exist."
            extra={
                <Button type="primary" onClick={() => navigate('/')}>
                    Back to Home
                </Button>
            }
        />
    )
}

export default NotFound