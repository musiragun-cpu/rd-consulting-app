// 참고자료 컴포넌트 (특허, 보고서, 기술로드맵 등 외부 소스 관리)
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/database';
import PdfImport from './PdfImport';
import './References.css';

const REF_TYPES = [
    { id: 'patent',   label: '특허',        icon: '📋', color: '#f59e0b' },
    { id: 'report',   label: '보고서',      icon: '📄', color: '#6366f1' },
    { id: 'roadmap',  label: '기술로드맵',  icon: '🗺️', color: '#10b981' },
    { id: 'paper',    label: '논문',        icon: '🔬', color: '#8b5cf6' },
    { id: 'etc',      label: '기타',        icon: '📎', color: '#6b7280' },
];

const EMPTY_FORM = { type: 'patent', title: '', url: '', memo: '' };

export default function References({ projectId, targetType, targetId, label = '참고자료' }) {
    const [isAdding, setIsAdding] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [editingId, setEditingId] = useState(null);

    const refs = useLiveQuery(
        () => (projectId && targetId != null)
            ? db.references
                .where('[targetType+targetId]')
                .equals([targetType, targetId])
                .toArray()
            : [],
        [projectId, targetType, targetId]
    );

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) return;

        if (editingId) {
            await db.references.update(editingId, {
                type: form.type,
                title: form.title,
                url: form.url,
                memo: form.memo,
            });
        } else {
            await db.references.add({
                projectId,
                targetType,
                targetId,
                type: form.type,
                title: form.title,
                url: form.url,
                memo: form.memo,
                createdAt: new Date().toISOString(),
            });
        }
        setForm(EMPTY_FORM);
        setIsAdding(false);
        setEditingId(null);
    };

    const handleEdit = (ref) => {
        setForm({ type: ref.type, title: ref.title, url: ref.url || '', memo: ref.memo || '' });
        setEditingId(ref.id);
        setIsAdding(true);
    };

    const handleDelete = async (id) => {
        if (confirm('참고자료를 삭제하시겠습니까?')) {
            await db.references.delete(id);
        }
    };

    const handleCancel = () => {
        setForm(EMPTY_FORM);
        setIsAdding(false);
        setEditingId(null);
    };

    if (!projectId || targetId == null) return null;

    return (
        <div className="references-section">
            <div className="references-header">
                <h4 className="references-title">📎 {label}</h4>
                {!isAdding && (
                    <button className="btn btn-ghost btn-xs" onClick={() => setIsAdding(true)}>
                        + 추가
                    </button>
                )}
            </div>

            {/* 추가/수정 폼 */}
            {isAdding && (
                <form className="ref-form glass-card" onSubmit={handleSubmit}>
                    {/* 유형 선택 */}
                    <div className="ref-type-group">
                        {REF_TYPES.map(t => (
                            <label key={t.id} className={`ref-type-btn ${form.type === t.id ? 'active' : ''}`} style={{ '--type-color': t.color }}>
                                <input
                                    type="radio"
                                    name="type"
                                    value={t.id}
                                    checked={form.type === t.id}
                                    onChange={handleChange}
                                />
                                {t.icon} {t.label}
                            </label>
                        ))}
                    </div>

                    <div className="form-group">
                        <label className="label">제목 *</label>
                        <input
                            type="text"
                            name="title"
                            className="input"
                            placeholder="예) 중기부 2024 바이오 기술로드맵"
                            value={form.title}
                            onChange={handleChange}
                            required
                            autoFocus
                        />
                    </div>

                    <div className="form-group">
                        <label className="label">URL</label>
                        <input
                            type="url"
                            name="url"
                            className="input"
                            placeholder="https://..."
                            value={form.url}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label className="label">메모</label>
                        <textarea
                            name="memo"
                            className="textarea"
                            placeholder="핵심 내용, 참고 포인트 등 메모"
                            rows={2}
                            value={form.memo}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn btn-secondary btn-sm" onClick={handleCancel}>취소</button>
                        <button type="submit" className="btn btn-primary btn-sm">
                            {editingId ? '수정' : '저장'}
                        </button>
                    </div>
                </form>
            )}

            {/* 참고자료 목록 */}
            {refs && refs.length > 0 && (
                <ul className="ref-list">
                    {refs.map(ref => {
                        const refType = REF_TYPES.find(t => t.id === ref.type) || REF_TYPES[4];
                        return (
                            <li key={ref.id} className="ref-item" style={{ '--type-color': refType.color }}>
                                <div className="ref-main">
                                    <span className="ref-badge">{refType.icon} {refType.label}</span>
                                    <div className="ref-content">
                                        {ref.url
                                            ? <a href={ref.url} target="_blank" rel="noopener noreferrer" className="ref-title">{ref.title}</a>
                                            : <span className="ref-title">{ref.title}</span>
                                        }
                                        {ref.memo && <p className="ref-memo">{ref.memo}</p>}
                                    </div>
                                </div>
                                <div className="ref-actions">
                                    <button className="btn btn-ghost btn-xs" onClick={() => handleEdit(ref)}>✏️</button>
                                    <button className="btn btn-ghost btn-xs" onClick={() => handleDelete(ref.id)}>🗑️</button>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}

            {/* PDF에서 가져오기 */}
            <PdfImport
                projectId={projectId}
                targetType={targetType}
                targetId={targetId}
            />

            {refs && refs.length === 0 && !isAdding && (
                <p className="ref-empty">참고자료가 없습니다. + 추가 또는 PDF에서 가져오세요.</p>
            )}
        </div>
    );
}
