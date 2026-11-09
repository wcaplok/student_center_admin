import React from 'react';
import { Card } from 'antd';
import { getIcon } from './data.tsx';

const nodeTypes = [
  {
    type: 'start',
    label: 'Start Node',
    icon: 'start',
    description: 'Workflow entry point',
  },
  {
    type: 'approval',
    label: 'Approval Node',
    icon: 'approval',
    description: 'Approval required',
  },
  {
    type: 'form',
    label: 'Form Node',
    icon: 'form',
    description: 'Fill out the form',
  },
  {
    type: 'timer',
    label: 'Timer Node',
    icon: 'timer',
    description: 'Scheduled execution',
  },
  {
    type: 'branch',
    label: 'Branch Node',
    icon: 'branch',
    description: 'Conditional branch',
  },
  {
    type: 'team',
    label: 'Team Node',
    icon: 'team',
    description: 'Team collaboration',
  },
];

const Sidebar: React.FC = () => {
  const onDragStart = (event: React.DragEvent, nodeType: string) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <Card title="Node Types" className="w-64">
      <div className="space-y-2">
        {nodeTypes.map((node) => (
          <div
            key={node.type}
            className="p-3 bg-white rounded-lg border border-gray-200 cursor-move hover:border-blue-500 hover:shadow-md transition-all"
            onDragStart={(e) => onDragStart(e, node.type)}
            draggable
          >
            <div className="flex items-center gap-2">
              <span className="text-lg text-gray-600">{getIcon(node.icon)}</span>
              <div>
                <div className="font-medium text-sm">{node.label}</div>
                <div className="text-xs text-gray-500">{node.description}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default Sidebar;