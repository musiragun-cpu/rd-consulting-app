// 기술 트리 커스텀 노드 컴포넌트
import { Handle, Position } from '@xyflow/react';
import './TechTree.css';

const NODE_COLORS = {
    final: '#10b981',
    module: '#6366f1',
    unit: '#8b5cf6',
    element: '#a855f7'
};

const NODE_LABELS = {
    final: '최종',
    module: '모듈',
    unit: '단위',
    element: '요소'
};

export default function TechNode({ data, selected }) {
    const color = NODE_COLORS[data.nodeType] || '#6366f1';

    return (
        <div
            className={`tech-node ${data.nodeType} ${selected ? 'selected' : ''}`}
            style={{ '--node-color': color }}
        >
            <Handle type="target" position={Position.Top} />

            <div className="node-header">
                <span className="node-badge" style={{ background: color }}>
                    {NODE_LABELS[data.nodeType]}
                </span>
            </div>

            <div className="node-content">
                <h4 className="node-title">{data.label}</h4>
                {data.description && (
                    <p className="node-description">{data.description}</p>
                )}
                {data.quantitativeGoal && (
                    <div className="node-goal">
                        <span className="goal-label">목표:</span>
                        <span className="goal-value">{data.quantitativeGoal}</span>
                    </div>
                )}
            </div>

            <Handle type="source" position={Position.Bottom} />
        </div>
    );
}
