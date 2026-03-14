// 개발 일정 관리 (간트차트)
import { useState, useMemo } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/database';
import { useProjectStore } from '../../stores/store';
import './Schedule.css';

const TASK_COLORS = [
    '#6366f1', '#10b981', '#f59e0b', '#ef4444',
    '#8b5cf6', '#06b6d4', '#ec4899', '#84cc16'
];

// 날짜 유틸
const toDate = (str) => new Date(str + 'T00:00:00');
const diffDays = (a, b) => Math.round((b - a) / 86400000);
const addDays = (d, n) => new Date(d.getTime() + n * 86400000);
const fmtDate = (d) => d.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
const fmtMonth = (d) => d.toLocaleDateString('ko-KR', { year: 'numeric', month: 'short' });

function buildMonthHeaders(minDate, totalDays) {
    const headers = [];
    let cur = new Date(minDate.getFullYear(), minDate.getMonth(), 1);
    while (cur <= addDays(minDate, totalDays)) {
        const next = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
        const start = Math.max(0, diffDays(minDate, cur));
        const end = Math.min(totalDays, diffDays(minDate, next));
        headers.push({ label: fmtMonth(cur), left: start, width: end - start });
        cur = next;
    }
    return headers;
}

export default function Schedule() {
    const { currentProject, goToNextStep, goToPrevStep } = useProjectStore();
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        name: '', startDate: '', endDate: '', progress: 0
    });

    const schedules = useLiveQuery(
        () => currentProject
            ? db.schedules.where('projectId').equals(currentProject.id).toArray()
            : [],
        [currentProject]
    );

    // 전체 날짜 범위 계산
    const { minDate, totalDays } = useMemo(() => {
        if (!schedules || schedules.length === 0)
            return { minDate: new Date(), totalDays: 30 };
        const allDates = schedules.flatMap(s => [toDate(s.startDate), toDate(s.endDate)]);
        const min = new Date(Math.min(...allDates));
        const max = new Date(Math.max(...allDates));
        // 양쪽 여백 3일씩
        const paddedMin = addDays(min, -3);
        const paddedMax = addDays(max, 3);
        return { minDate: paddedMin, totalDays: Math.max(diffDays(paddedMin, paddedMax), 30) };
    }, [schedules]);

    const monthHeaders = useMemo(() => buildMonthHeaders(minDate, totalDays), [minDate, totalDays]);

    const getBarStyle = (s) => {
        const start = Math.max(0, diffDays(minDate, toDate(s.startDate)));
        const end = Math.min(totalDays, diffDays(minDate, toDate(s.endDate)));
        const width = Math.max(end - start, 1);
        return {
            left: `${(start / totalDays) * 100}%`,
            width: `${(width / totalDays) * 100}%`,
        };
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!currentProject) return;
        if (editingId) {
            await db.schedules.update(editingId, { ...formData, progress: Number(formData.progress) });
        } else {
            await db.schedules.add({ ...formData, progress: 0, projectId: currentProject.id });
        }
        setFormData({ name: '', startDate: '', endDate: '', progress: 0 });
        setIsAdding(false);
        setEditingId(null);
    };

    const handleEdit = (s) => {
        setFormData({ name: s.name, startDate: s.startDate, endDate: s.endDate, progress: s.progress });
        setEditingId(s.id);
        setIsAdding(true);
    };

    const handleDelete = async (id) => {
        if (confirm('이 일정을 삭제하시겠습니까?')) await db.schedules.delete(id);
    };

    const handleProgress = async (id, val) => {
        await db.schedules.update(id, { progress: Number(val) });
    };

    const today = new Date();
    const todayOffset = diffDays(minDate, today);
    const todayPct = (todayOffset / totalDays) * 100;
    const showToday = todayOffset >= 0 && todayOffset <= totalDays;

    return (
        <div className="page schedule">
            <div className="page-header">
                <div>
                    <h1 className="page-title">📅 개발 일정</h1>
                    <p className="page-description">기술개발 프로젝트의 일정을 간트차트로 관리합니다.</p>
                </div>
                <button className="btn btn-primary" onClick={() => { setEditingId(null); setFormData({ name: '', startDate: '', endDate: '', progress: 0 }); setIsAdding(true); }}>
                    <span>+</span> 새 일정
                </button>
            </div>

            {/* 일정 추가/수정 폼 */}
            {isAdding && (
                <div className="glass-card form-card animate-fadeIn">
                    <h3>{editingId ? '일정 수정' : '새 일정 추가'}</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="label">일정명 *</label>
                            <input type="text" className="input" placeholder="예: 1단계 기초연구"
                                value={formData.name} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} required />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label className="label">시작일 *</label>
                                <input type="date" className="input" value={formData.startDate}
                                    onChange={e => setFormData(p => ({ ...p, startDate: e.target.value }))} required />
                            </div>
                            <div className="form-group">
                                <label className="label">종료일 *</label>
                                <input type="date" className="input" value={formData.endDate}
                                    onChange={e => setFormData(p => ({ ...p, endDate: e.target.value }))} required />
                            </div>
                        </div>
                        {editingId && (
                            <div className="form-group">
                                <label className="label">진행률: {formData.progress}%</label>
                                <input type="range" min="0" max="100" value={formData.progress}
                                    onChange={e => setFormData(p => ({ ...p, progress: e.target.value }))}
                                    className="progress-slider-large" />
                            </div>
                        )}
                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => { setIsAdding(false); setEditingId(null); }}>취소</button>
                            <button type="submit" className="btn btn-primary">{editingId ? '수정' : '저장'}</button>
                        </div>
                    </form>
                </div>
            )}

            {/* 간트차트 */}
            <div className="gantt-wrap glass-card">
                {(!schedules || schedules.length === 0) ? (
                    <div className="gantt-empty">일정을 추가하면 간트차트가 표시됩니다.</div>
                ) : (
                    <div className="gantt-scroll">
                        {/* 월 헤더 */}
                        <div className="gantt-grid">
                            <div className="gantt-label-col" />
                            <div className="gantt-chart-col">
                                <div className="gantt-months">
                                    {monthHeaders.map((m, i) => (
                                        <div key={i} className="gantt-month"
                                            style={{ left: `${(m.left / totalDays) * 100}%`, width: `${(m.width / totalDays) * 100}%` }}>
                                            {m.label}
                                        </div>
                                    ))}
                                </div>

                                {/* 오늘 선 */}
                                {showToday && (
                                    <div className="gantt-today" style={{ left: `${todayPct}%` }}>
                                        <span className="gantt-today-label">오늘</span>
                                    </div>
                                )}

                                {/* 월 구분선 */}
                                {monthHeaders.map((m, i) => (
                                    <div key={i} className="gantt-month-line"
                                        style={{ left: `${(m.left / totalDays) * 100}%` }} />
                                ))}
                            </div>
                        </div>

                        {/* 일정 행 */}
                        {schedules.map((s, idx) => {
                            const color = TASK_COLORS[idx % TASK_COLORS.length];
                            const barStyle = getBarStyle(s);
                            return (
                                <div key={s.id} className="gantt-row-item">
                                    {/* 라벨 */}
                                    <div className="gantt-label-col">
                                        <div className="gantt-task-info">
                                            <span className="gantt-dot" style={{ background: color }} />
                                            <div>
                                                <div className="gantt-task-name">{s.name}</div>
                                                <div className="gantt-task-date">
                                                    {fmtDate(toDate(s.startDate))} ~ {fmtDate(toDate(s.endDate))}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="gantt-task-actions">
                                            <span className="gantt-pct">{s.progress}%</span>
                                            <button className="btn btn-ghost btn-xs" onClick={() => handleEdit(s)}>✏️</button>
                                            <button className="btn btn-ghost btn-xs" onClick={() => handleDelete(s.id)}>🗑️</button>
                                        </div>
                                    </div>

                                    {/* 바 */}
                                    <div className="gantt-chart-col gantt-bar-row">
                                        <div className="gantt-bar-track">
                                            <div className="gantt-bar-outer" style={{ ...barStyle, background: `${color}30`, border: `1.5px solid ${color}` }}>
                                                <div className="gantt-bar-fill" style={{ width: `${s.progress}%`, background: color }} />
                                                <span className="gantt-bar-label" style={{ color }}>
                                                    {s.name}
                                                </span>
                                            </div>
                                        </div>
                                        {/* 진행률 슬라이더 */}
                                        <input type="range" min="0" max="100" value={s.progress}
                                            onChange={e => handleProgress(s.id, e.target.value)}
                                            className="progress-slider" style={{ '--color': color }} />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* 요약 통계 */}
            {schedules && schedules.length > 0 && (
                <div className="gantt-summary glass-card">
                    <div className="summary-item">
                        <span className="summary-label">총 일정</span>
                        <span className="summary-value">{schedules.length}개</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">평균 진행률</span>
                        <span className="summary-value">
                            {Math.round(schedules.reduce((a, s) => a + s.progress, 0) / schedules.length)}%
                        </span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">완료</span>
                        <span className="summary-value">{schedules.filter(s => s.progress === 100).length}개</span>
                    </div>
                    <div className="summary-item">
                        <span className="summary-label">전체 기간</span>
                        <span className="summary-value">{totalDays - 6}일</span>
                    </div>
                </div>
            )}

            <div className="step-navigation">
                <button className="btn btn-secondary" onClick={goToPrevStep}>← 이전: 기술 트리</button>
                <button className="btn btn-primary" onClick={goToNextStep}>다음: 참여기관/인력 →</button>
            </div>
        </div>
    );
}
