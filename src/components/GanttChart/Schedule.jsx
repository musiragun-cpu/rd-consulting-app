// 개발 일정 관리 (간트차트)
import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../data/database';
import { useProjectStore } from '../../stores/store';
import './Schedule.css';

const SCHEDULE_TYPES = [
    { id: 'chain', label: '체인형 (폭포수)', icon: '🔗' },
    { id: 'agile', label: '에자일형 (스프린트)', icon: '🔄' }
];

export default function Schedule() {
    const { currentProject, goToNextStep, goToPrevStep } = useProjectStore();
    const [scheduleType, setScheduleType] = useState('chain');
    const [isAdding, setIsAdding] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        startDate: '',
        endDate: '',
        progress: 0,
        type: 'task'
    });

    const schedules = useLiveQuery(
        () => currentProject
            ? db.schedules.where('projectId').equals(currentProject.id).toArray()
            : [],
        [currentProject]
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!currentProject) return;

        await db.schedules.add({
            ...formData,
            projectId: currentProject.id
        });

        setFormData({ name: '', startDate: '', endDate: '', progress: 0, type: 'task' });
        setIsAdding(false);
    };

    const handleDelete = async (id) => {
        if (confirm('이 일정을 삭제하시겠습니까?')) {
            await db.schedules.delete(id);
        }
    };

    const handleProgressChange = async (id, progress) => {
        await db.schedules.update(id, { progress: parseInt(progress) });
    };

    // 간단한 간트차트 시각화를 위한 날짜 계산
    const getDateRange = () => {
        if (!schedules || schedules.length === 0) return { minDate: new Date(), maxDate: new Date() };

        const dates = schedules.flatMap(s => [new Date(s.startDate), new Date(s.endDate)]);
        return {
            minDate: new Date(Math.min(...dates)),
            maxDate: new Date(Math.max(...dates))
        };
    };

    const calculatePosition = (startDate, endDate) => {
        const { minDate, maxDate } = getDateRange();
        const totalDays = (maxDate - minDate) / (1000 * 60 * 60 * 24) || 1;
        const start = (new Date(startDate) - minDate) / (1000 * 60 * 60 * 24);
        const duration = (new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24);

        return {
            left: `${(start / totalDays) * 100}%`,
            width: `${(duration / totalDays) * 100}%`
        };
    };

    return (
        <div className="page schedule">
            <div className="page-header">
                <div>
                    <h1 className="page-title">📅 개발 일정</h1>
                    <p className="page-description">
                        기술개발 프로젝트의 일정을 체인형 또는 에자일형으로 관리합니다.
                    </p>
                </div>
                <button className="btn btn-primary" onClick={() => setIsAdding(true)}>
                    <span>+</span> 새 일정
                </button>
            </div>

            {/* 일정 유형 선택 */}
            <div className="schedule-type-selector glass-card">
                <span className="selector-label">일정 관리 방식:</span>
                {SCHEDULE_TYPES.map(type => (
                    <button
                        key={type.id}
                        className={`btn ${scheduleType === type.id ? 'btn-primary' : 'btn-secondary'}`}
                        onClick={() => setScheduleType(type.id)}
                    >
                        {type.icon} {type.label}
                    </button>
                ))}
            </div>

            {/* 일정 추가 폼 */}
            {isAdding && (
                <div className="glass-card form-card animate-fadeIn">
                    <h3>새 일정 추가</h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="label">일정명 *</label>
                            <input
                                type="text"
                                className="input"
                                placeholder="일정 이름"
                                value={formData.name}
                                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                                required
                            />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label className="label">시작일 *</label>
                                <input
                                    type="date"
                                    className="input"
                                    value={formData.startDate}
                                    onChange={(e) => setFormData(prev => ({ ...prev, startDate: e.target.value }))}
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label className="label">종료일 *</label>
                                <input
                                    type="date"
                                    className="input"
                                    value={formData.endDate}
                                    onChange={(e) => setFormData(prev => ({ ...prev, endDate: e.target.value }))}
                                    required
                                />
                            </div>
                        </div>
                        <div className="form-actions">
                            <button type="button" className="btn btn-secondary" onClick={() => setIsAdding(false)}>
                                취소
                            </button>
                            <button type="submit" className="btn btn-primary">저장</button>
                        </div>
                    </form>
                </div>
            )}

            {/* 간트차트 */}
            <div className="gantt-container glass-card">
                <div className="gantt-header">
                    <div className="gantt-task-header">작업</div>
                    <div className="gantt-timeline-header">타임라인</div>
                </div>

                <div className="gantt-body">
                    {schedules?.length === 0 ? (
                        <div className="empty-message">일정을 추가해주세요.</div>
                    ) : (
                        schedules?.map(schedule => (
                            <div key={schedule.id} className="gantt-row">
                                <div className="gantt-task">
                                    <span className="task-name">{schedule.name}</span>
                                    <div className="task-dates">
                                        {schedule.startDate} ~ {schedule.endDate}
                                    </div>
                                </div>
                                <div className="gantt-timeline">
                                    <div
                                        className="gantt-bar"
                                        style={calculatePosition(schedule.startDate, schedule.endDate)}
                                    >
                                        <div
                                            className="gantt-progress"
                                            style={{ width: `${schedule.progress}%` }}
                                        />
                                        <span className="progress-label">{schedule.progress}%</span>
                                    </div>
                                </div>
                                <div className="gantt-actions">
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={schedule.progress}
                                        onChange={(e) => handleProgressChange(schedule.id, e.target.value)}
                                        className="progress-slider"
                                    />
                                    <button
                                        className="btn btn-ghost btn-xs"
                                        onClick={() => handleDelete(schedule.id)}
                                    >
                                        🗑️
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* 네비게이션 */}
            <div className="step-navigation">
                <button className="btn btn-secondary" onClick={goToPrevStep}>
                    ← 이전: 기술 트리
                </button>
                <button className="btn btn-primary" onClick={goToNextStep}>
                    다음: 참여기관/인력 →
                </button>
            </div>
        </div>
    );
}
