import React from 'react';
import { Node, Edge } from 'reactflow';
import {
  UserOutlined,
  CheckCircleOutlined,
  LoadingOutlined,
  FileOutlined,
  FormOutlined,
  ClockCircleOutlined,
  TeamOutlined,
  BranchesOutlined,
} from '@ant-design/icons';

export interface NodeData {
  label: string;
  description: string;
  icon: string;
}

// 创建一个图标映射对象
const iconMap: Record<string, typeof UserOutlined> = {
  start: UserOutlined,
  approval: LoadingOutlined,
  form: FormOutlined,
  timer: ClockCircleOutlined,
  branch: BranchesOutlined,
  team: TeamOutlined,
  default: FileOutlined,
};

export const getNodeData = (type: string): NodeData => {
  switch (type) {
    case 'start':
      return {
        label: 'Start',
        description: 'Workflow start node',
        icon: 'start',
      };
    case 'approval':
      return {
        label: 'Approval',
        description: 'Awaiting approval',
        icon: 'approval',
      };
    case 'form':
      return {
        label: 'Form',
        description: 'Fill out the form',
        icon: 'form',
      };
    case 'timer':
      return {
        label: 'Timer',
        description: 'Scheduled execution',
        icon: 'timer',
      };
    case 'branch':
      return {
        label: 'Branch',
        description: 'Conditional branch',
        icon: 'branch',
      };
    case 'team':
      return {
        label: 'Team',
        description: 'Team collaboration',
        icon: 'team',
      };
    default:
      return {
        label: 'Node',
        description: 'Default node',
        icon: 'default',
      };
  }
};

export const getIcon = (iconType: string) => {
  const IconComponent = iconMap[iconType] || iconMap.default;
  return React.createElement(IconComponent);
};

export const initialNodes: Node[] = [
  {
    id: '1',
    type: 'custom',
    position: { x: 250, y: 50 },
    data: getNodeData('start'),
  },
  {
    id: '2',
    type: 'custom',
    position: { x: 250, y: 200 },
    data: getNodeData('approval'),
  },
];

export const initialEdges: Edge[] = [
  {
    id: 'e1-2',
    source: '1',
    target: '2',
    type: 'smoothstep',
    animated: true,
  },
];