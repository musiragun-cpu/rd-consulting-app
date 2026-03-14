// 목표 설정 페이지
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/database';
import { useProjectStore } from '../../stores/store';
import './GoalSetting.css';

const GOAL_CATEGORIES = [
    { id: 'performance', label: '성능 목표', icon: '⚡' },
    { id: 'quality', label: '품질 목표', icon: '✅' },
    { id: 'cost', label: '비용 목표', icon: '💰' },
    { id: 'schedule', label: '일정 목표', icon: '📅' },
    { id: 'market', label: '시장 목표', icon: '🎯' }
];

export default function GoalSetting() {
    const { currentProject, goToNextStep, goToPrevStep } = useProjectStore();
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [activeTab, setActiveTab] = useState('quantitative');
    const [formData, setFormData] = useState({
        type: 'quantitative',
        category: 'performance',
        description: '',
        targetValue: '',
        unit: '',
        deadline: ''
    });

    const goals = useLiveQuery(
        () => currentProject
            ? db.goals.where('projectId').equals(currentProject.id).toArray()
            : [],
        [currentProject]
    );

    const quantitativeGoals = goals?.filter(g => g.type === 'quantitative') || [];
    const qualitativeGoals = goals?.filter(g => g.type === 'qualitative') || [];

    const resetForm = () => {
        setFormData({ type: activeTab, category: 'performance', description: '', targetValue: '', unit: '', deadline: '' });
        setIsAdding(false);
        setEditingId(null);
    };

    const handleEdit = (goal) => {
        setFormData({ category: goal.category, description: goal.description, targetValue: goal.targetValue || '', unit: goal.unit || '', deadline: goal.deadline || '' });
        setActiveTab(goal.type);
        setEditingId(goal.id);
        setIsAdding(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!currentProject) return;
        try {
            if (editingId) {
                await db.goals.update(editingId, { ...formData, type: activeTab });
            } else {
                await db.goals.add({ ...formData, projectId: currentProject.id, type: activeTab });
            }
            resetForm();
        } catch (error) {
            console.error('목표 저장 실패:', error);
        }
    };

    const handleDelete = async (id) => {
        if (confirm('이 목표를 삭제하시겠습니까?')) {
            await db.goals.delete(id);
        }
    };

    return (
        <div className="page goal-setting">
            <div className="page-header">
                <div>
                    <h1 className="page-title">🎯 목표 설정</h1>
                    <p className="page-description">
                        기술개발의 정량적/정성적 목표를 정의합니다.
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => { setEditingId(null); setIsAdding(true); }}>
                    <span>+</span> 새 목표
                </button>
            </div>

            {/* 탭 */}
            <div className="tabs">
                <button
                    className={`tab ${activeTab === 'quantitative' ? 'active' : ''}`}
                    onClick={() => setActiveTab('quantitative')}
                >
                    📊 정량적 목표 ({quantitativeGoals.length})
                </button>
                <button
                    className={`tab ${activeTab === 'qualitative' ? 'active' : ''}`}
                    onClick={() => setActiveTab('qualitative')}
                >
                    📝 정성적 목표 ({qualitativeGoals.length})
                </button>
            </div>

            {/* 입력 폼 */}
            {isAdding && (
                <div className="glass-card form-card animate-fadeIn">
                    <h3>{editingId ? '목표 수정' : `${activeTab === 'quantitative' ? '정량적' : '정성적'} 목표 추가`}</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-row">
                            <div className="form-group">
                                <label className="label">카테고리</label>
                                <select
                                    className="select"
                                    value={formData.category}
                                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                                >
                                    {GOAL_CATEGORIES.map(cat => (
                                        <option key={cat.id} value={cat.id}>{cat.icon} {cat.label}</option>
                                    ))}
                                </select>
                            </div>
                            {activeTab === 'quantitative' && (
                                <div className="form-group">
                                    <label className="label">목표 기한</label>
                                    <input
                                        type="date"
                                        className="input"
                                        value={formData.deadline}
                                        onChange={(e) => setFormData(prev => ({ ...prev, deadline: e.target.value }))}
                                    />
                                </div>
                            )}
                        </div>

                        <div className="form-group">
                            <label className="label">목표 설명 *</label>
                            <textarea
                                className="textarea"
                                placeholder="달성하고자 하는 목표를 구체적으로 기술하세요"
                                rows={3}
                                value={formData.description}
                                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                                required
                            />
                        </div>

                        {activeTab === 'quantitative' && (
                            <div className="form-row">
                                <div className="form-group">
                                    <label className="label">목표 수치 *</label>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="예: 95, 100, 50"
                                        value={formData.targetValue}
                                        onChange={(e) => setFormData(prev => ({ ...prev, targetValue: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="label">단위</label>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="예: %, ms, EA"
                                        value={formData.unit}
                                        onChange={(e) => setFormData(prev => ({ ...prev, unit: e.target.value }))}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={resetForm}>
                                취소
                            </button>
                            <button type="submit" className="btn btn-primary">
                                {editingId ? '수정' : '저장'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* 목표 목록 */}
            <div className="goals-list">
                {(activeTab === 'quantitative' ? quantitativeGoals : qualitativeGoals).map(goal => {
                    const category = GOAL_CATEGORIES.find(c => c.id === goal.category);
                    return (
                        <div key={goal.id} className="glass-card goal-card">
                            <div className="goal-header">
                                <span className="goal-category">
                                    {category?.icon} {category?.label}
                                </span>
                                <div>
                                    <button className="btn btn-ghost" onClick={() => handleEdit(goal)}>✏️</button>
                                    <button className="btn btn-ghost" onClick={() => handleDelete(goal.id)}>🗑️</button>
                                </div>
                            </div>
                            <p className="goal-description">{goal.description}</p>
                            {goal.type === 'quantitative' && goal.targetValue && (
                                <div className="goal-target">
                                    <span className="target-value">{goal.targetValue}</span>
                                    {goal.unit && <span className="target-unit">{goal.unit}</span>}
                                </div>
                            )}
                            {goal.deadline && (
                                <div className="goal-deadline">
                                    📅 {new Date(goal.deadline).toLocaleDateString('ko-KR')}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* 네비게이션 */}
            <div className="step-navigation">
                <button className="btn btn-secondary" onClick={goToPrevStep}>
                    ← 이전: 기술 아이디어
                </button>
                <button className="btn btn-primary" onClick={goToNextStep}>
                    다음: 기술 로드맵 →
                </button>
            </div>
        </div>
    );
}
