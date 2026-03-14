// 기술 아이디어 기획 페이지
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/database';
import { useProjectStore } from '../../stores/store';
import References from '../References/References';
import './IdeaPlanning.css';

export default function IdeaPlanning() {
    const { currentProject, goToNextStep } = useProjectStore();
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        background: '',
        purpose: ''
    });
    const [isEditing, setIsEditing] = useState(false);

    // 현재 프로젝트의 아이디어 조회
    const ideas = useLiveQuery(
        () => currentProject
            ? db.ideas.where('projectId').equals(currentProject.id).toArray()
            : [],
        [currentProject]
    );

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!currentProject) {
            alert('먼저 프로젝트를 선택해주세요.');
            return;
        }

        try {
            await db.ideas.add({
                ...formData,
                projectId: currentProject.id,
                createdAt: new Date().toISOString()
            });
            setFormData({ title: '', description: '', background: '', purpose: '' });
            setIsEditing(false);
        } catch (error) {
            console.error('아이디어 저장 실패:', error);
        }
    };

    const handleDelete = async (id) => {
        if (confirm('이 아이디어를 삭제하시겠습니까?')) {
            await db.ideas.delete(id);
        }
    };

    return (
        <div className="page idea-planning">
            <div className="page-header">
                <div>
                    <h1 className="page-title">💡 기술 아이디어 기획</h1>
                    <p className="page-description">
                        R&D 프로젝트의 기술 아이디어를 정의하고 배경과 목적을 명확히 합니다.
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => setIsEditing(true)}>
                    <span>+</span> 새 아이디어
                </button>
            </div>

            {/* 아이디어 입력 폼 */}
            {isEditing && (
                <div className="glass-card form-card animate-fadeIn">
                    <h3>새 기술 아이디어</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="label">아이디어 제목 *</label>
                            <input
                                type="text"
                                name="title"
                                className="input"
                                placeholder="기술 아이디어의 핵심 제목을 입력하세요"
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="label">개요</label>
                            <textarea
                                name="description"
                                className="textarea"
                                placeholder="기술 아이디어에 대한 간략한 설명"
                                rows={3}
                                value={formData.description}
                                onChange={handleChange}
                            />
                        </div>

                        <div className="form-row">
                            <div className="form-group">
                                <label className="label">개발 배경</label>
                                <textarea
                                    name="background"
                                    className="textarea"
                                    placeholder="왜 이 기술이 필요한가?"
                                    rows={4}
                                    value={formData.background}
                                    onChange={handleChange}
                                />
                            </div>

                            <div className="form-group">
                                <label className="label">개발 목적</label>
                                <textarea
                                    name="purpose"
                                    className="textarea"
                                    placeholder="이 기술로 달성하고자 하는 것"
                                    rows={4}
                                    value={formData.purpose}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => setIsEditing(false)}>
                                취소
                            </button>
                            <button type="submit" className="btn btn-primary">
                                저장
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* 아이디어 목록 */}
            <div className="ideas-grid">
                {ideas?.map(idea => (
                    <div key={idea.id} className="glass-card idea-card">
                        <div className="idea-header">
                            <h3>{idea.title}</h3>
                            <div className="idea-actions">
                                <button className="btn btn-ghost" onClick={() => handleDelete(idea.id)}>
                                    🗑️
                                </button>
                            </div>
                        </div>
                        {idea.description && <p className="idea-description">{idea.description}</p>}
                        <div className="idea-details">
                            {idea.background && (
                                <div className="detail-section">
                                    <h4>개발 배경</h4>
                                    <p>{idea.background}</p>
                                </div>
                            )}
                            {idea.purpose && (
                                <div className="detail-section">
                                    <h4>개발 목적</h4>
                                    <p>{idea.purpose}</p>
                                </div>
                            )}
                        </div>
                        <References
                            projectId={currentProject?.id}
                            targetType="idea"
                            targetId={idea.id}
                            label="참고자료 (특허/보고서/로드맵)"
                        />
                        <div className="idea-footer">
                            <span className="badge">
                                {new Date(idea.createdAt).toLocaleDateString('ko-KR')}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {/* 다음 단계 버튼 */}
            {ideas?.length > 0 && (
                <div className="step-navigation">
                    <button className="btn btn-primary" onClick={goToNextStep}>
                        다음: 목표 설정 →
                    </button>
                </div>
            )}
        </div>
    );
}
