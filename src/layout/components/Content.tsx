import { Layout } from 'antd'
import { observer } from 'mobx-react-lite'
// import React from 'react'
import { CSSProperties, ReactNode } from 'react'

interface ContentProps {
  className?: string
  style?: CSSProperties
  children?: ReactNode
}

const { Content: AntContent } = Layout

const Content = observer(({ className, style, children }: ContentProps) => {
  return (
    <AntContent className={`flex flex-1 min-h-0 ${className || ''}` }>
      <div 
        className="mx-auto w-full min-w-0 min-h-0"
       
      >
        <div className="h-full overflow-auto  bg-transparent p-[10px]"  style={style}>
          {children}
        </div>
      </div>
    </AntContent>
  )
})

export default Content 
