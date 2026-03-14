// 기술 로드맵 페이지 (시장 → 제품 → 기술 → 자원)
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/database';
import { useProjectStore } from '../../stores/store';
import References from '../References/References';
import './TechRoadmap.css';

const LEVELS = [
    { id: 'market', label: '시장 (Market)', icon: '🌍', color: '#10b981' },
    { id: 'product', label: '제품 (Product)', icon: '📦', color: '#6366f1' },
    { id: 'technology', label: '기술 (Technology)', icon: '⚙️', color: '#8b5cf6' },
    { id: 'resource', label: '자원 (Resource)', icon: '🔧', color: '#a855f7' }
];

export default function TechRoadmap() {
    const { currentProject, goToNextStep, goToPrevStep } = useProjectStore();
    const [editingLevel, setEditingLevel] = useState(null);
    const [editingItem, setEditingItem] = useState(null);
    const [formData, setFormData] = useState({ name: '', description: '' });

    // DB에서 로드맵 아이템 조회
    const roadmapItems = useLiveQuery(
        () => currentProject
            ? db.roadmapItems.where('projectId').equals(currentProject.id).toArray()
            : [],
        [currentProject]
    );

    const getItemsByLevel = (level) => {
        return roadmapItems?.filter(item => item.level === level) || [];
    };

    const handleAddItem = (level) => {
        setEditingLevel(level);
        setEditingItem(null);
        setFormData({ name: '', description: '' });
    };

    const handleEditItem = (item) => {
        setEditingLevel(item.level);
        setEditingItem(item);
        setFormData({ name: item.name, description: item.description || '' });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!currentProject) return;

        try {
            if (editingItem) {
                await db.roadmapItems.update(editingItem.id, formData);
            } else {
                await db.roadmapItems.add({
                    ...formData,
                    projectId: currentProject.id,
                    level: editingLevel,
                    order: getItemsByLevel(editingLevel).length
                });
            }
            setEditingLevel(null);
            setEditingItem(null);
            setFormData({ name: '', description: '' });
        } catch (error) {
            console.error('저장 실패:', error);
        }
    };

    const handleDelete = async (id) => {
        if (confirm('이 항목을 삭제하시겠습니까?')) {
            await db.roadmapItems.delete(id);
        }
    };

    const handleCancel = () => {
        setEditingLevel(null);
        setEditingItem(null);
        setFormData({ name: '', description: '' });
    };

    return (
        <div className="page tech-roadmap">
            <div className="page-header">
                <div>
                    <h1 className="page-title">🗺️ 기술 로드맵</h1>
                    <p className="page-description">
                        시장 → 제품 → 기술 → 자원의 계층적 구조를 정의합니다.
                    </p>
                </div>
            </div>

            {/* 로드맵 레벨 그리드 */}
            <div className="roadmap-container">
                <div className="roadmap-flow">
                    {LEVELS.map((level, index) => (
                        <div key={level.id} className="roadmap-level">
                            <div className="level-header" style={{ borderColor: level.color }}>
                                <span className="level-icon">{level.icon}</span>
                                <h3>{level.label}</h3>
                                <button
                                    className="btn btn-ghost btn-sm"
                                    onClick={() => handleAddItem(level.id)}
                                >
                                    +
                                </button>
                            </div>

                            <div className="level-items">
                                {getItemsByLevel(level.id).map(item => (
                                    <div
                                        key={item.id}
                                        className="roadmap-item"
                                        style={{ '--accent-color': level.color }}
                                    >
                                        <div className="item-content">
                                            <h4>{item.name}</h4>
                                            {item.description && <p>{item.description}</p>}
                                        </div>
                                        <div className="item-actions">
                                            <button
                                                className="btn btn-ghost btn-xs"
                                                onClick={() => handleEditItem(item)}
                                            >
                                                ✏️
                                            </button>
                                            <button
                                                className="btn btn-ghost btn-xs"
                                                onClick={() => handleDelete(item.id)}
                                            >
                                                🗑️
                                            </button>
                                        </div>
                                        <References
                                            projectId={currentProject?.id}
                                            targetType="roadmapItem"
                                            targetId={item.id}
                                            label="참고자료"
                                        />
                                    </div>
                                ))}

                                {/* 인라인 편집 폼 */}
                                {editingLevel === level.id && (
                                    <form className="inline-form" onSubmit={handleSubmit}>
                                        <input
                                            type="text"
                                            className="input"
                                            placeholder="항목명"
                                            value={formData.name}
                                            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                            required
                                            autoFocus
                                        />
                                        <textarea
                                            className="textarea"
                                            placeholder="설명 (선택)"
                                            rows={2}
                                            value={formData.description}
                                            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                        />
                                        <div className="inline-form-actions">
                                            <button type="button" className="btn btn-ghost btn-xs" onClick={handleCancel}>
                                                취소
                                            </button>
                                            <button type="submit" className="btn btn-primary btn-xs">
                                                저장
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>

                            {/* 연결 화살표 */}
                            {index < LEVELS.length - 1 && (
                                <div className="level-connector">
                                    <svg width="40" height="24" viewBox="0 0 40 24">
                                        <path
                                            d="M0 12 L30 12 M25 6 L32 12 L25 18"
                                            stroke="var(--border-color)"
                                            strokeWidth="2"
                                            fill="none"
                                        />
                                    </svg>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* 안내 메시지 */}
            <div className="glass-card info-card">
                <h4>💡 기술 로드맵 작성 가이드</h4>
                <ul>
                    <li><strong>시장:</strong> 타겟 시장, 고객군, 시장 규모 등</li>
                    <li><strong>제품:</strong> 개발할 제품/서비스, 핵심 기능</li>
                    <li><strong>기술:</strong> 필요한 핵심 기술, 기술 요소</li>
                    <li><strong>자원:</strong> 인력, 설비, 예산 등 필요 자원</li>
                </ul>
            </div>

            {/* 네비게이션 */}
            <div className="step-navigation">
                <button className="btn btn-secondary" onClick={goToPrevStep}>
                    ← 이전: 목표 설정
                </button>
                <button className="btn btn-primary" onClick={goToNextStep}>
                    다음: 기술 트리 →
                </button>
            </div>
        </div>
    );
}
