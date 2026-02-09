// Zustand Store - Global State Management
import { create } from 'zustand';

export const useProjectStore = create((set, get) => ({
    // Current Project
    currentProject: null,
    setCurrentProject: (project) => set({ currentProject: project }),

    // Current Step in Workflow
    // 순서: idea → goals → roadmap → techTree → schedule → team
    currentStep: 'idea',
    setCurrentStep: (step) => set({ currentStep: step }),

    // Workflow Steps 정의 (기술 로드맵 → 기술 트리 순서)
    workflowSteps: [
        { id: 'idea', label: '기술 아이디어', icon: '💡' },
        { id: 'goals', label: '목표 설정', icon: '🎯' },
        { id: 'roadmap', label: '기술 로드맵', icon: '🗺️' },
        { id: 'techTree', label: '기술 트리', icon: '🌳' },
        { id: 'schedule', label: '개발 일정', icon: '📅' },
        { id: 'team', label: '참여기관/인력', icon: '👥' }
    ],

    // Navigation
    goToNextStep: () => {
        const { currentStep, workflowSteps } = get();
        const currentIndex = workflowSteps.findIndex(s => s.id === currentStep);
        if (currentIndex < workflowSteps.length - 1) {
            set({ currentStep: workflowSteps[currentIndex + 1].id });
        }
    },

    goToPrevStep: () => {
        const { currentStep, workflowSteps } = get();
        const currentIndex = workflowSteps.findIndex(s => s.id === currentStep);
        if (currentIndex > 0) {
            set({ currentStep: workflowSteps[currentIndex - 1].id });
        }
    },

    // Sidebar collapsed state
    sidebarCollapsed: false,
    toggleSidebar: () => set((state) => ({ sidebarCollapsed: !state.sidebarCollapsed })),

    // Modal state
    modalOpen: false,
    modalContent: null,
    openModal: (content) => set({ modalOpen: true, modalContent: content }),
    closeModal: () => set({ modalOpen: false, modalContent: null }),
}));

export const useTechTreeStore = create((set, get) => ({
    nodes: [],
    edges: [],

    setNodes: (nodes) => set({ nodes }),
    setEdges: (edges) => set({ edges }),

    addNode: (node) => set((state) => ({ nodes: [...state.nodes, node] })),
    updateNode: (id, data) => set((state) => ({
        nodes: state.nodes.map(node =>
            node.id === id ? { ...node, data: { ...node.data, ...data } } : node
        )
    })),
    removeNode: (id) => set((state) => ({
        nodes: state.nodes.filter(node => node.id !== id),
        edges: state.edges.filter(edge => edge.source !== id && edge.target !== id)
    })),

    addEdge: (edge) => set((state) => ({ edges: [...state.edges, edge] })),
    removeEdge: (id) => set((state) => ({
        edges: state.edges.filter(edge => edge.id !== id)
    })),

    // Selected node for editing
    selectedNode: null,
    setSelectedNode: (node) => set({ selectedNode: node }),
}));

export const useRoadmapStore = create((set) => ({
    levels: {
        market: [],     // 시장
        product: [],    // 제품
        technology: [], // 기술
        resource: []    // 자원
    },

    setLevelItems: (level, items) => set((state) => ({
        levels: { ...state.levels, [level]: items }
    })),

    addItem: (level, item) => set((state) => ({
        levels: {
            ...state.levels,
            [level]: [...state.levels[level], item]
        }
    })),

    updateItem: (level, id, data) => set((state) => ({
        levels: {
            ...state.levels,
            [level]: state.levels[level].map(item =>
                item.id === id ? { ...item, ...data } : item
            )
        }
    })),

    removeItem: (level, id) => set((state) => ({
        levels: {
            ...state.levels,
            [level]: state.levels[level].filter(item => item.id !== id)
        }
    })),
}));
