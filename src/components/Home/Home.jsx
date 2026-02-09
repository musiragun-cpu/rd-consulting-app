// 홈페이지 / 대시보드
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/database';
import { useProjectStore } from '../../stores/store';
import './Home.css';

export default function Home() {
    const navigate = useNavigate();
    const { currentProject, setCurrentProject, workflowSteps } = useProjectStore();

    const projects = useLiveQuery(() => db.projects.toArray(), []);

    const handleSelectProject = (project) => {
        setCurrentProject(project);
        navigate('/idea');
    };

    const handleCreateProject = async () => {
        const name = prompt('새 프로젝트 이름을 입력하세요:');
        if (!name) return;

        const id = await db.projects.add({
            name,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        });

        const project = await db.projects.get(id);
        setCurrentProject(project);
        navigate('/idea');
    };

    return (
        <div className="page home">
            <div className="home-hero">
                <div className="hero-content">
                    <h1>🔬 R&D 기획 컨설팅</h1>
                    <p>
                        체계적인 기술 기획부터 프로젝트 일정 관리까지,
                        <br />R&D 컨설턴트를 위한 통합 관리 플랫폼
                    </p>
                    <button className="btn btn-primary btn-lg" onClick={handleCreateProject}>
                        <span>+</span> 새 프로젝트 시작
                    </button>
                </div>
            </div>

            {/* 워크플로우 안내 */}
            <div className="workflow-section">
                <h2>📋 R&D 기획 워크플로우</h2>
                <div className="workflow-steps">
                    {workflowSteps.map((step, index) => (
                        <div key={step.id} className="workflow-step glass-card">
                            <span className="step-number">{index + 1}</span>
                            <span className="step-icon">{step.icon}</span>
                            <h3>{step.label}</h3>
                        </div>
                    ))}
                </div>
            </div>

            {/* 최근 프로젝트 */}
            {projects && projects.length > 0 && (
                <div className="projects-section">
                    <h2>📁 최근 프로젝트</h2>
                    <div className="projects-grid">
                        {projects.slice(0, 6).map(project => (
                            <div
                                key={project.id}
                                className={`glass-card project-card ${currentProject?.id === project.id ? 'active' : ''}`}
                                onClick={() => handleSelectProject(project)}
                            >
                                <h3>{project.name}</h3>
                                <p className="project-date">
                                    생성: {new Date(project.createdAt).toLocaleDateString('ko-KR')}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* 기능 소개 */}
            <div className="features-section">
                <h2>✨ 주요 기능</h2>
                <div className="features-grid">
                    <div className="glass-card feature-card">
                        <span className="feature-icon">🗺️</span>
                        <h3>기술 로드맵</h3>
                        <p>시장 → 제품 → 기술 → 자원의 일관적 계층화</p>
                    </div>
                    <div className="glass-card feature-card">
                        <span className="feature-icon">🌳</span>
                        <h3>기술 트리</h3>
                        <p>최종기술에서 요소기술까지 체계적 구조화</p>
                    </div>
                    <div className="glass-card feature-card">
                        <span className="feature-icon">📊</span>
                        <h3>정량적 목표</h3>
                        <p>각 기술 단위별 측정 가능한 목표 설정</p>
                    </div>
                    <div className="glass-card feature-card">
                        <span className="feature-icon">📅</span>
                        <h3>개발 일정</h3>
                        <p>간트차트 기반 체인형/에자일형 일정 관리</p>
                    </div>
                    <div className="glass-card feature-card">
                        <span className="feature-icon">🤖</span>
                        <h3>AI 분석</h3>
                        <p>기술 예측 및 논문/특허 자료 분석 지원</p>
                    </div>
                    <div className="glass-card feature-card">
                        <span className="feature-icon">👥</span>
                        <h3>팀 관리</h3>
                        <p>참여기관 역량 정의 및 역할 배분</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
