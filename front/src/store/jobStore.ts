import { create } from 'zustand';
import { jobsApi } from '../api/jobs.api';
import type {
    JobListItem,
    JobDetailResponse,
    JobStatus,
    CreateJobResponse,
    CancelJobResponse,
} from '../types/jobs.types'

interface JobState {
    jobs: JobListItem[];
    total: number;
    loading: boolean;
    activeJobId: string | null;
    activeJob: JobDetailResponse | null;
    loadingJob: boolean;
    urlsInput: string;
    creating: boolean;

    pollInterval: NodeJS.Timeout | null;
    currentJobId: string | null;

    setUrlsInput: (urls: string) => void;
    fetchJobs: () => Promise<void>;
    fetchJobDetails: (jobId: string) => Promise<JobDetailResponse | null>;
    selectJob: (jobId: string) => Promise<void>;
    createJob: () => Promise<CreateJobResponse>;
    cancelJob: (jobId: string) => Promise<CancelJobResponse>;
    clearAllJobs: () => Promise<void>;
    stopPolling: () => void;
    startPolling: (jobId: string) => void;
    reset: () => void;
}

const isFinished = (status: JobStatus): boolean => {
    return ['completed', 'cancelled', 'failed'].includes(status);
};

export const useJobStore = create<JobState>((set, get) => ({
    jobs: [],
    total: 0,
    loading: false,
    activeJobId: null,
    activeJob: null,
    loadingJob: false,
    urlsInput: '',
    creating: false,
    pollInterval: null,
    currentJobId: null,

    setUrlsInput: (urls: string) => set({ urlsInput: urls.split('\n')
            .map(line => {
                let url = line.trim();

                // Удаляем запятые в конце
                url = url.replace(/,$/, '');

                // Удаляем лишние пробелы внутри
                url = url.replace(/\s+/g, '');

                // Удаляем кавычки (одинарные и двойные)
                url = url.replace(/^['"]\s*|\s*['"]$/g, '');

                return url;
            }).join('\n')
    }),

    fetchJobs: async () => {
        set({ loading: true });
        try {
            const response = await jobsApi.getAllJobs();
            set({
                jobs: response.jobs,
                total: response.total,
                loading: false,
            });
        } catch (error) {
            set({ loading: false });
            throw error;
        }
    },

    fetchJobDetails: async (jobId: string) => {
        set({ loadingJob: true });
        try {
            const data = await jobsApi.getJobById(jobId);
            set({ activeJob: data, loadingJob: false });
            return data;
        } catch (error) {
            set({ loadingJob: false });
            throw error;
        }
    },

    stopPolling: () => {
        const { pollInterval } = get();
        if (pollInterval) {
            clearInterval(pollInterval);
            set({ pollInterval: null, currentJobId: null });
        }
    },

    startPolling: (jobId: string) => {
        const { stopPolling, fetchJobDetails, fetchJobs } = get();

        stopPolling();

        set({ currentJobId: jobId });

        const poll = async () => {
            const { currentJobId, activeJob } = get();

            if (currentJobId !== jobId) return;

            try {
                const data = await jobsApi.getJobById(jobId);

                if (get().currentJobId !== jobId) return;

                set({ activeJob: data });

                if (isFinished(data.status)) {
                    get().stopPolling();
                    await fetchJobs();
                }
            } catch (error) {
                console.error('Poll error:', error);
            }
        };

        poll();

        const interval = setInterval(poll, 3000);
        set({ pollInterval: interval });
    },

    selectJob: async (jobId: string) => {
        const { activeJobId, stopPolling, fetchJobDetails, startPolling } = get();

        if (jobId === activeJobId) return;

        stopPolling();
        set({ activeJobId: jobId });

        try {
            const data = await fetchJobDetails(jobId);
            if (data && !isFinished(data.status)) {
                startPolling(jobId);
            }
        } catch (error) {
            // Ошибка уже обработана в fetchJobDetails
        }
    },

    createJob: async () => {
        const { urlsInput, fetchJobs, selectJob } = get();

        const urls = urlsInput
            .split('\n')
            .map(s => s.trim())
            .filter(Boolean);

        if (urls.length === 0) {
            throw new Error('Введите хотя бы один URL');
        }

        set({ creating: true });

        try {
            const response = await jobsApi.createJob(urls);
            set({ urlsInput: '', creating: false });

            await fetchJobs();
            await selectJob(response.jobId);

            return response;
        } catch (error) {
            set({ creating: false });
            throw error;
        }
    },

    cancelJob: async (jobId: string) => {
        try {
            const response = await jobsApi.cancelJob(jobId);

            const data = await jobsApi.getJobById(jobId);
            set({ activeJob: data });

            await get().fetchJobs();

            const { activeJobId, stopPolling } = get();
            if (activeJobId === jobId) {
                stopPolling();
            }

            return response;
        } catch (error) {
            throw error;
        }
    },

    clearAllJobs: async () => {
        try {
            await jobsApi.clearAllJobs();

            get().stopPolling();

            set({ activeJobId: null, activeJob: null });

            await get().fetchJobs();
        } catch (error) {
            throw error;
        }
    },

    reset: () => {
        get().stopPolling();
        set({
            jobs: [],
            total: 0,
            loading: false,
            activeJobId: null,
            activeJob: null,
            loadingJob: false,
            urlsInput: '',
            creating: false,
            pollInterval: null,
            currentJobId: null,
        });
    },
}));