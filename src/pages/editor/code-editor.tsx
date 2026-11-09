import React, { useState, useCallback, useEffect } from 'react'
import { Card, Select, Space, Button, message, theme } from 'antd'
import { CodeOutlined } from '@ant-design/icons'
import CodeEditor from '@/components/CodeEditor'
import { useStore } from '@/store'
import type { SelectProps } from 'antd'

// 语言选项配置
const languages: SelectProps['options'] = [
  {
    label: 'Popular Languages',
    options: [
      { label: 'JavaScript', value: 'javascript' },
      { label: 'TypeScript', value: 'typescript' },
      { label: 'HTML', value: 'html' },
      { label: 'CSS', value: 'css' },
      { label: 'JSON', value: 'json' },
    ]
  },
  {
    label: 'Backend Languages',
    options: [
      { label: 'Python', value: 'python' },
      { label: 'Java', value: 'java' },
      { label: 'C++', value: 'cpp' },
      { label: 'Go', value: 'go' },
      { label: 'PHP', value: 'php' },
    ]
  },
  {
    label: 'Databases',
    options: [
      { label: 'SQL', value: 'sql' },
      { label: 'MongoDB', value: 'mongodb' },
    ]
  },
  {
    label: 'Markup Languages',
    options: [
      { label: 'Markdown', value: 'markdown' },
      { label: 'XML', value: 'xml' },
      { label: 'YAML', value: 'yaml' },
    ]
  }
]

const themes = [
  { label: 'Dark', value: 'vs-dark' },
  { label: 'Light', value: 'light' }
]

const CodeEditorPage: React.FC = () => {
  const [code, setCode] = useState(`console.log('Hello World!')`)
  const [language, setLanguage] = useState('javascript')
  const [editorTheme, setEditorTheme] = useState<'vs-dark' | 'light'>('vs-dark')
  const { token } = theme.useToken()
  const { ConfigStore } = useStore()

  // 监听系统主题变化
  useEffect(() => {
    const theme = ConfigStore.isDark ? 'vs-dark' : 'light'
    setEditorTheme(theme)
  }, [ConfigStore.isDark])

  const handleLanguageChange = (value: string) => {
    setLanguage(value)
  }

  const handleThemeChange = (value: 'vs-dark' | 'light') => {
    setEditorTheme(value)
    // 同步更新系统主题
    ConfigStore.setThemeMode(value === 'vs-dark' ? 'dark' : 'light')
  }

  const handleSave = useCallback((value: string) => {
    message.success('Code saved')
    console.log('Saved code:', value)
  }, [])

  const handleFormat = useCallback(() => {
    message.success('Code formatted')
  }, [])

  return (
    <div className="code-editor-page">
      <Card
        title="Code Editor"
        className="shadow-md"
        style={{
          backgroundColor: ConfigStore.isDark ? '#1e1e1e' : '#ffffff',
          color: ConfigStore.isDark ? '#ffffff' : '#000000',
          border: ConfigStore.isDark ? 'none' : '1px solid #e5e7eb'
        }}
      >
        <div className="mb-4 flex justify-between items-center flex-wrap gap-4">
          <Space size="middle">
            <div className="flex items-center gap-2">
              <span className={ConfigStore.isDark ? 'text-white' : 'text-gray-600'}>
                Language:
              </span>
              <Select
                value={language}
                onChange={handleLanguageChange}
                options={languages}
                style={{ width: 160 }}
                popupMatchSelectWidth={false}
                className={`min-w-[160px] ${!ConfigStore.isDark ? 'border-gray-300' : ''}`}
                dropdownStyle={{
                  backgroundColor: ConfigStore.isDark ? '#1e1e1e' : '#ffffff',
                  border: ConfigStore.isDark ? '1px solid #383838' : '1px solid #d9d9d9'
                }}
              />
            </div>
            <div className="flex items-center gap-2">
              <span className={ConfigStore.isDark ? 'text-white' : 'text-gray-600'}>
                Theme:
              </span>
              <Select
                value={editorTheme}
                onChange={handleThemeChange}
                options={themes}
                style={{ width: 100 }}
                className={!ConfigStore.isDark ? 'border-gray-300' : ''}
                dropdownStyle={{
                  backgroundColor: ConfigStore.isDark ? '#1e1e1e' : '#ffffff',
                  border: ConfigStore.isDark ? '1px solid #383838' : '1px solid #d9d9d9'
                }}
              />
            </div>
          </Space>
          <Space>
            <Button
              type="primary"
              onClick={handleFormat}
              style={{
                backgroundColor: token.colorPrimary,
                borderColor: token.colorPrimary
              }}
            >
              Format Code
            </Button>
          </Space>
        </div>

        <div className={`rounded-md overflow-hidden ${!ConfigStore.isDark ? 'border border-gray-200' : ''}`}>
          <CodeEditor
            value={code}
            onChange={setCode}
            language={language}
            theme={editorTheme}
            height={600}
            onSave={handleSave}
            options={{
              fontSize: 14,
              fontFamily: 'Fira Code, Consolas, Monaco, monospace',
              minimap: {
                enabled: true,
                maxColumn: 80,
                renderCharacters: false
              },
              scrollbar: {
                verticalScrollbarSize: 8,
                horizontalScrollbarSize: 8
              }
            }}
          />
        </div>
      </Card>
    </div>
  )
}

export default CodeEditorPage

export const routeConfig = {
  title: 'route.editor.code',
  icon: <CodeOutlined />,
  layout: true,

  sort: 100
}