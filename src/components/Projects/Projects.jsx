// 프로젝트 관리 페이지
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/database';
import { useProjectStore } from '../../stores/store';
import './Projects.css';

export default function Projects() {
    const navigate = useNavigate();
    const { currentProject, setCurrentProject } = useProjectStore();
    const [isAdding, setIsAdding] = useState(false);
    const [newName, setNewName] = useState('');

    const projects = useLiveQuery(() => db.projects.toArray(), []);

    const handleCreate = async (e) => {
        e.preventDefault();
        if (!newName.trim()) return;

        const id = await db.projects.add({
            name: newName,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });

        const project = await db.projects.get(id);
        setCurrentProject(project);
        setNewName('');
        setIsAdding(false);
        navigate('/idea');
    };

    const handleSelect = (project) => {
        setCurrentProject(project);
        navigate('/idea');
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation();
        if (!confirm('이 프로젝트를 삭제하시겠습니까?\n모든 관련 데이터가 삭제됩니다.')) return;

        // 관련 데이터 모두 삭제
        await db.ideas.where('projectId').equals(id).delete();
        await db.goals.where('projectId').equals(id).delete();
        await db.roadmapItems.where('projectId').equals(id).delete();
        await db.techTreeNodes.where('projectId').equals(id).delete();
        await db.techTreeEdges.where('projectId').equals(id).delete();
        await db.schedules.where('projectId').equals(id).delete();
        await db.organizations.where('projectId').equals(id).delete();
        await db.participants.where('projectId').equals(id).delete();
        await db.projects.delete(id);

        if (currentProject?.id === id) {
            setCurrentProject(null);
        }
    };

    return (
        <div className="page projects">
            <div className="page-header">
                <div>
                    <h1 className="page-title">📁 프로젝트 관리</h1>
                    <p className="page-description">R&D 기획 프로젝트를 관리합니다.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setIsAdding(true)}>
                    <span>+</span> 새 프로젝트
                </button>
            </div>

            {/* 새 프로젝트 폼 */}
            {isAdding && (
                <div className="glass-card form-card animate-fadeIn">
                    <h3>새 프로젝트 생성</h3>
                    <form onSubmit={handleCreate}>
                        <div className="form-group">
                            <label className="label">프로젝트명 *</label>
                            <input
                                type="text"
                                className="input"
                                placeholder="프로젝트 이름을 입력하세요"
                                value={newName}
                                onChange={(e) => setNewName(e.target.value)}
                                autoFocus
                                required
                            />
                        </div>
                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => setIsAdding(false)}>
                                취소
                            </button>
                            <button type="submit" className="btn btn-primary">생성</button>
                        </div>
                    </form>
                </div>
            )}

            {/* 프로젝트 목록 */}
            <div className="projects-list">
                {projects?.length === 0 ? (
                    <div className="empty-state glass-card">
                        <span className="empty-icon">📂</span>
                        <h3>프로젝트가 없습니다</h3>
                        <p>새 프로젝트를 생성하여 R&D 기획을 시작하세요.</p>
                        <button className="btn btn-primary" onClick={() => setIsAdding(true)}>
                            새 프로젝트 만들기
                        </button>
                    </div>
                ) : (
                    projects?.map(project => (
                        <div
                            key={project.id}
                            className={`glass-card project-item ${currentProject?.id === project.id ? 'active' : ''}`}
                            onClick={() => handleSelect(project)}
                        >
                            <div className="project-info">
                                <h3>{project.name}</h3>
                                <div className="project-meta">
                                    <span>생성: {new Date(project.createdAt).toLocaleDateString('ko-KR')}</span>
                                    <span>수정: {new Date(project.updatedAt).toLocaleDateString('ko-KR')}</span>
                                </div>
                            </div>
                            <div className="project-actions">
                                {currentProject?.id === project.id && (
                                    <span className="badge badge-primary">현재 선택됨</span>
                                )}
                                <button
                                    className="btn btn-ghost"
                                    onClick={(e) => handleDelete(project.id, e)}
                                >
                                    🗑️
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
