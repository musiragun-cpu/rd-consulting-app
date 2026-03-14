// IndexedDB Database Schema
import Dexie from 'dexie';

export const db = new Dexie('RDConsultingDB');

db.version(2).stores({
    // 참고자료 (특허, 보고서, 기술로드맵 등) — extractedText, fileName 포함
    references: '++id, projectId, [targetType+targetId], type, title, createdAt',
});

db.version(1).stores({
    // 프로젝트 정보
    projects: '++id, name, createdAt, updatedAt',

    // 기술 아이디어
    ideas: '++id, projectId, title, description, background, purpose, createdAt',

    // 정량적/정성적 목표
    goals: '++id, projectId, ideaId, type, category, description, targetValue, unit, deadline',

    // 기술 로드맵 (시장→제품→기술→자원)
    roadmapItems: '++id, projectId, level, parentId, name, description, order',

    // 기술 트리 노드 (최종→모듈→단위→요소)
    techTreeNodes: '++id, projectId, roadmapItemId, type, parentId, name, description, quantitativeGoal, position',

    // 기술 트리 연결
    techTreeEdges: '++id, projectId, sourceId, targetId',

    // 간트차트 일정
    schedules: '++id, projectId, techNodeId, name, startDate, endDate, progress, type, dependencies',

    // 참여기관
    organizations: '++id, projectId, name, capabilities, role',

    // 참여인력
    participants: '++id, projectId, organizationId, name, expertise, role, assignment'
});

export default db;
