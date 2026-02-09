// 참여기관/인력 관리 페이지
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/database';
import { useProjectStore } from '../../stores/store';
import './TeamManagement.css';

export default function TeamManagement() {
    const { currentProject, goToPrevStep } = useProjectStore();
    const [activeTab, setActiveTab] = useState('organizations');
    const [isAddingOrg, setIsAddingOrg] = useState(false);
    const [isAddingPerson, setIsAddingPerson] = useState(false);

    const [orgForm, setOrgForm] = useState({ name: '', capabilities: '', role: '' });
    const [personForm, setPersonForm] = useState({
        name: '', expertise: '', role: '', organizationId: '', assignment: ''
    });

    const organizations = useLiveQuery(
        () => currentProject
            ? db.organizations.where('projectId').equals(currentProject.id).toArray()
            : [],
        [currentProject]
    );

    const participants = useLiveQuery(
        () => currentProject
            ? db.participants.where('projectId').equals(currentProject.id).toArray()
            : [],
        [currentProject]
    );

    const handleAddOrg = async (e) => {
        e.preventDefault();
        if (!currentProject) return;

        await db.organizations.add({
            ...orgForm,
            projectId: currentProject.id
        });

        setOrgForm({ name: '', capabilities: '', role: '' });
        setIsAddingOrg(false);
    };

    const handleAddPerson = async (e) => {
        e.preventDefault();
        if (!currentProject) return;

        await db.participants.add({
            ...personForm,
            organizationId: personForm.organizationId ? parseInt(personForm.organizationId) : null,
            projectId: currentProject.id
        });

        setPersonForm({ name: '', expertise: '', role: '', organizationId: '', assignment: '' });
        setIsAddingPerson(false);
    };

    const handleDeleteOrg = async (id) => {
        if (confirm('이 기관을 삭제하시겠습니까?')) {
            await db.organizations.delete(id);
            await db.participants.where('organizationId').equals(id).delete();
        }
    };

    const handleDeletePerson = async (id) => {
        if (confirm('이 인력을 삭제하시겠습니까?')) {
            await db.participants.delete(id);
        }
    };

    return (
        <div className="page team-management">
            <div className="page-header">
                <div>
                    <h1 className="page-title">👥 참여기관 / 인력 관리</h1>
                    <p className="page-description">
                        참여기관의 역량 정의와 인력의 역할 배분을 관리합니다.
                    </p>
                </div>
            </div>

            {/* 탭 */}
            <div className="tabs">
                <button
                    className={`tab ${activeTab === 'organizations' ? 'active' : ''}`}
                    onClick={() => setActiveTab('organizations')}
                >
                    🏢 참여기관 ({organizations?.length || 0})
                </button>
                <button
                    className={`tab ${activeTab === 'participants' ? 'active' : ''}`}
                    onClick={() => setActiveTab('participants')}
                >
                    👤 참여인력 ({participants?.length || 0})
                </button>
            </div>

            {/* 참여기관 탭 */}
            {activeTab === 'organizations' && (
                <div className="tab-content">
                    <div className="content-header">
                        <button className="btn btn-primary" onClick={() => setIsAddingOrg(true)}>
                            + 기관 추가
                        </button>
                    </div>

                    {isAddingOrg && (
                        <div className="glass-card form-card animate-fadeIn">
                            <h3>참여기관 추가</h3>
                            <form onSubmit={handleAddOrg}>
                                <div className="form-group">
                                    <label className="label">기관명 *</label>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="기관/회사명"
                                        value={orgForm.name}
                                        onChange={(e) => setOrgForm(prev => ({ ...prev, name: e.target.value }))}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="label">보유 역량</label>
                                    <textarea
                                        className="textarea"
                                        placeholder="기관이 보유한 기술적 역량, 인프라; 등"
                                        rows={3}
                                        value={orgForm.capabilities}
                                        onChange={(e) => setOrgForm(prev => ({ ...prev, capabilities: e.target.value }))}
                                    />
                                </div>
                                <div className="form-group">
                                    <label className="label">담당 역할</label>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="예: 주관기관, 참여기관, 위탁기관"
                                        value={orgForm.role}
                                        onChange={(e) => setOrgForm(prev => ({ ...prev, role: e.target.value }))}
                                    />
                                </div>
                                <div className="form-actions">
                                    <button type="button" className="btn btn-secondary" onClick={() => setIsAddingOrg(false)}>
                                        취소
                                    </button>
                                    <button type="submit" className="btn btn-primary">저장</button>
                                </div>
                            </form>
                        </div>
                    )}

                    <div className="cards-grid">
                        {organizations?.map(org => (
                            <div key={org.id} className="glass-card org-card">
                                <div className="card-header">
                                    <h3>🏢 {org.name}</h3>
                                    <button className="btn btn-ghost" onClick={() => handleDeleteOrg(org.id)}>🗑️</button>
                                </div>
                                {org.role && <span className="badge badge-primary">{org.role}</span>}
                                {org.capabilities && (
                                    <div className="card-section">
                                        <h4>보유 역량</h4>
                                        <p>{org.capabilities}</p>
                                    </div>
                                )}
                                <div className="card-footer">
                                    <span className="member-count">
                                        👤 {participants?.filter(p => p.organizationId === org.id).length || 0}명
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* 참여인력 탭 */}
            {activeTab === 'participants' && (
                <div className="tab-content">
                    <div className="content-header">
                        <button className="btn btn-primary" onClick={() => setIsAddingPerson(true)}>
                            + 인력 추가
                        </button>
                    </div>

                    {isAddingPerson && (
                        <div className="glass-card form-card animate-fadeIn">
                            <h3>참여인력 추가</h3>
                            <form onSubmit={handleAddPerson}>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="label">이름 *</label>
                                        <input
                                            type="text"
                                            className="input"
                                            placeholder="이름"
                                            value={personForm.name}
                                            onChange={(e) => setPersonForm(prev => ({ ...prev, name: e.target.value }))}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="label">소속 기관</label>
                                        <select
                                            className="select"
                                            value={personForm.organizationId}
                                            onChange={(e) => setPersonForm(prev => ({ ...prev, organizationId: e.target.value }))}
                                        >
                                            <option value="">선택 안함</option>
                                            {organizations?.map(org => (
                                                <option key={org.id} value={org.id}>{org.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="label">전문 분야</label>
                                    <input
                                        type="text"
                                        className="input"
                                        placeholder="전문 분야, 경력 등"
                                        value={personForm.expertise}
                                        onChange={(e) => setPersonForm(prev => ({ ...prev, expertise: e.target.value }))}
                                    />
                                </div>
                                <div className="form-row">
                                    <div className="form-group">
                                        <label className="label">역할</label>
                                        <input
                                            type="text"
                                            className="input"
                                            placeholder="예: 연구책임자, 참여연구원"
                                            value={personForm.role}
                                            onChange={(e) => setPersonForm(prev => ({ ...prev, role: e.target.value }))}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="label">담당 업무</label>
                                        <input
                                            type="text"
                                            className="input"
                                            placeholder="담당할 기술/업무"
                                            value={personForm.assignment}
                                            onChange={(e) => setPersonForm(prev => ({ ...prev, assignment: e.target.value }))}
                                        />
                                    </div>
                                </div>
                                <div className="form-actions">
                                    <button type="button" className="btn btn-secondary" onClick={() => setIsAddingPerson(false)}>
                                        취소
                                    </button>
                                    <button type="submit" className="btn btn-primary">저장</button>
                                </div>
                            </form>
                        </div>
                    )}

                    <div className="cards-grid">
                        {participants?.map(person => {
                            const org = organizations?.find(o => o.id === person.organizationId);
                            return (
                                <div key={person.id} className="glass-card person-card">
                                    <div className="card-header">
                                        <h3>👤 {person.name}</h3>
                                        <button className="btn btn-ghost" onClick={() => handleDeletePerson(person.id)}>🗑️</button>
                                    </div>
                                    <div className="person-meta">
                                        {org && <span className="badge">{org.name}</span>}
                                        {person.role && <span className="badge badge-primary">{person.role}</span>}
                                    </div>
                                    {person.expertise && <p className="expertise">{person.expertise}</p>}
                                    {person.assignment && (
                                        <div className="assignment">
                                            <strong>담당:</strong> {person.assignment}
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* 네비게이션 */}
            <div className="step-navigation">
                <button className="btn btn-secondary" onClick={goToPrevStep}>
                    ← 이전: 개발 일정
                </button>
                <button className="btn btn-primary" disabled>
                    ✅ 기획 완료
                </button>
            </div>
        </div>
    );
}
