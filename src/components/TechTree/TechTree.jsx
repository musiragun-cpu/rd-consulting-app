// 기술 트리 페이지 (최종기술 → 모듈기술 → 단위기술 → 요소기술)
import { useCallback, useMemo } from 'react';
import {
    ReactFlow,
    Background,
    Controls,
    MiniMap,
    addEdge,
    useNodesState,
    useEdgesState,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/database';
import { useProjectStore, useTechTreeStore } from '../../stores/store';
import TechNode from './TechNode';
import './TechTree.css';

const NODE_TYPES = [
    { type: 'final', label: '최종기술', color: '#10b981' },
    { type: 'module', label: '모듈기술', color: '#6366f1' },
    { type: 'unit', label: '단위기술', color: '#8b5cf6' },
    { type: 'element', label: '요소기술', color: '#a855f7' }
];

const nodeTypes = {
    techNode: TechNode
};

export default function TechTree() {
    const { currentProject, goToNextStep, goToPrevStep, openModal } = useProjectStore();
    const { selectedNode, setSelectedNode } = useTechTreeStore();

    // DB에서 노드와 엣지 조회
    const dbNodes = useLiveQuery(
        () => currentProject
            ? db.techTreeNodes.where('projectId').equals(currentProject.id).toArray()
            : [],
        [currentProject]
    );

    const dbEdges = useLiveQuery(
        () => currentProject
            ? db.techTreeEdges.where('projectId').equals(currentProject.id).toArray()
            : [],
        [currentProject]
    );

    // React Flow 형식으로 변환
    const initialNodes = useMemo(() => {
        return (dbNodes || []).map(node => ({
            id: String(node.id),
            type: 'techNode',
            position: node.position || { x: 250, y: 100 },
            data: {
                label: node.name,
                nodeType: node.type,
                description: node.description,
                quantitativeGoal: node.quantitativeGoal
            }
        }));
    }, [dbNodes]);

    const initialEdges = useMemo(() => {
        return (dbEdges || []).map(edge => ({
            id: String(edge.id),
            source: String(edge.sourceId),
            target: String(edge.targetId),
            type: 'smoothstep',
            animated: true
        }));
    }, [dbEdges]);

    const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
    const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

    const onConnect = useCallback(async (params) => {
        if (!currentProject) return;

        const newEdge = addEdge({ ...params, type: 'smoothstep', animated: true }, edges);
        setEdges(newEdge);

        // DB에 저장
        await db.techTreeEdges.add({
            projectId: currentProject.id,
            sourceId: parseInt(params.source),
            targetId: parseInt(params.target)
        });
    }, [edges, currentProject]);

    const handleAddNode = async (type) => {
        if (!currentProject) {
            alert('먼저 프로젝트를 선택해주세요.');
            return;
        }

        const id = await db.techTreeNodes.add({
            projectId: currentProject.id,
            type,
            name: `새 ${NODE_TYPES.find(t => t.type === type)?.label || '기술'}`,
            description: '',
            quantitativeGoal: '',
            position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 }
        });

        const nodeType = NODE_TYPES.find(t => t.type === type);
        setNodes(nds => [...nds, {
            id: String(id),
            type: 'techNode',
            position: { x: Math.random() * 400 + 100, y: Math.random() * 300 + 100 },
            data: {
                label: `새 ${nodeType?.label || '기술'}`,
                nodeType: type,
                description: '',
                quantitativeGoal: ''
            }
        }]);
    };

    const onNodeClick = (event, node) => {
        setSelectedNode(node);
    };

    const handleNodeDragStop = async (event, node) => {
        await db.techTreeNodes.update(parseInt(node.id), {
            position: node.position
        });
    };

    const handleDeleteNode = async () => {
        if (!selectedNode) return;

        await db.techTreeNodes.delete(parseInt(selectedNode.id));
        await db.techTreeEdges.where('sourceId').equals(parseInt(selectedNode.id)).delete();
        await db.techTreeEdges.where('targetId').equals(parseInt(selectedNode.id)).delete();

        setNodes(nds => nds.filter(n => n.id !== selectedNode.id));
        setEdges(eds => eds.filter(e => e.source !== selectedNode.id && e.target !== selectedNode.id));
        setSelectedNode(null);
    };

    return (
        <div className="page tech-tree">
            <div className="page-header">
                <div>
                    <h1 className="page-title">🌳 기술 트리</h1>
                    <p className="page-description">
                        최종기술 → 모듈기술 → 단위기술 → 요소기술의 계층적 기술 구조를 정의합니다.
                    </p>
                </div>
            </div>

            {/* 도구 모음 */}
            <div className="toolbar glass-card">
                <div className="toolbar-section">
                    <span className="toolbar-label">노드 추가:</span>
                    {NODE_TYPES.map(nodeType => (
                        <button
                            key={nodeType.type}
                            className="btn btn-secondary"
                            style={{ borderColor: nodeType.color }}
                            onClick={() => handleAddNode(nodeType.type)}
                        >
                            <span className="node-color" style={{ background: nodeType.color }}></span>
                            {nodeType.label}
                        </button>
                    ))}
                </div>
                {selectedNode && (
                    <div className="toolbar-section">
                        <button className="btn btn-ghost" onClick={handleDeleteNode}>
                            🗑️ 삭제
                        </button>
                    </div>
                )}
            </div>

            {/* React Flow 캔버스 */}
            <div className="tree-canvas">
                <ReactFlow
                    nodes={nodes}
                    edges={edges}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    onNodeClick={onNodeClick}
                    onNodeDragStop={handleNodeDragStop}
                    nodeTypes={nodeTypes}
                    fitView
                    snapToGrid
                    snapGrid={[15, 15]}
                >
                    <Background color="var(--border-color)" gap={20} />
                    <Controls />
                    <MiniMap
                        nodeColor={(node) => {
                            const type = node.data?.nodeType;
                            return NODE_TYPES.find(t => t.type === type)?.color || '#666';
                        }}
                        style={{ background: 'var(--bg-secondary)' }}
                    />
                </ReactFlow>
            </div>

            {/* 레전드 */}
            <div className="legend glass-card">
                <h4>기술 계층 구조</h4>
                <div className="legend-items">
                    {NODE_TYPES.map(nodeType => (
                        <div key={nodeType.type} className="legend-item">
                            <span className="legend-color" style={{ background: nodeType.color }}></span>
                            <span>{nodeType.label}</span>
                        </div>
                    ))}
                </div>
                <p className="legend-tip">💡 노드를 드래그하여 연결하고, 더블클릭하여 편집할 수 있습니다.</p>
            </div>

            {/* 네비게이션 */}
            <div className="step-navigation">
                <button className="btn btn-secondary" onClick={goToPrevStep}>
                    ← 이전: 기술 로드맵
                </button>
                <button className="btn btn-primary" onClick={goToNextStep}>
                    다음: 개발 일정 →
                </button>
            </div>
        </div>
    );
}
