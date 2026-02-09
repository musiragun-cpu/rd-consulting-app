// Main Layout Component
import { NavLink, Outlet } from 'react-router-dom';
import { useProjectStore } from '../../stores/store';
import './Layout.css';

export default function Layout() {
    const { workflowSteps, currentStep, setCurrentStep, currentProject } = useProjectStore();

    return (
        <div className="app-layout">
            {/* Header */}
            <header className="app-header">
                <div className="header-left">
                    <h1 className="app-logo">
                        <span className="logo-icon">🔬</span>
                        R&D 컨설팅
                    </h1>
                </div>
                <div className="header-center">
                    {currentProject && (
                        <span className="current-project">
                            프로젝트: <strong>{currentProject.name}</strong>
                        </span>
                    )}
                </div>
                <div className="header-right">
                    <button className="btn btn-ghost">
                        <span>💾</span> 저장
                    </button>
                    <button className="btn btn-ghost">
                        <span>📤</span> 내보내기
                    </button>
                </div>
            </header>

            {/* Main Container */}
            <div className="app-container">
                {/* Sidebar Navigation */}
                <aside className="sidebar">
                    <div className="sidebar-section">
                        <h3 className="sidebar-title">R&D 기획 단계</h3>
                        <nav className="sidebar-nav">
                            {workflowSteps.map((step, index) => (
                                <NavLink
                                    key={step.id}
                                    to={`/${step.id}`}
                                    className={({ isActive }) =>
                                        `sidebar-link ${isActive ? 'active' : ''} ${currentStep === step.id ? 'current' : ''}`
                                    }
                                    onClick={() => setCurrentStep(step.id)}
                                >
                                    <span className="step-number">{index + 1}</span>
                                    <span className="step-icon">{step.icon}</span>
                                    <span className="step-label">{step.label}</span>
                                </NavLink>
                            ))}
                        </nav>
                    </div>

                    <div className="sidebar-section sidebar-bottom">
                        <NavLink to="/projects" className="sidebar-link">
                            <span className="step-icon">📁</span>
                            <span className="step-label">프로젝트 관리</span>
                        </NavLink>
                        <NavLink to="/settings" className="sidebar-link">
                            <span className="step-icon">⚙️</span>
                            <span className="step-label">설정</span>
                        </NavLink>
                    </div>
                </aside>

                {/* Main Content */}
                <main className="main-content">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
