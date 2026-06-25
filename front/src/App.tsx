import React, { useEffect } from 'react';
import {
    Button,
    Input,
    Space,
    Card,
    List,
    Tag,
    message,
    Typography,
    Progress,
    Spin,
    Divider,
    theme,
} from 'antd'
import { useJobStore } from './store/jobStore';
import type { JobStatus } from './types/jobs.types';

const { TextArea } = Input;
const { Text, Title } = Typography;

const { useToken } = theme;

const STATUS_COLORS: Record<JobStatus, string> = {
    pending: 'default',
    in_progress: 'processing',
    completed: 'success',
    cancelled: 'warning',
    failed: 'error',
};

const STATUS_LABELS: Record<JobStatus, string> = {
    pending: 'Ожидает',
    in_progress: 'В процессе',
    completed: 'Завершена',
    cancelled: 'Отменена',
    failed: 'Ошибка',
};

function App() {
    const {
        jobs,
        total,
        loading,
        activeJobId,
        activeJob,
        loadingJob,
        urlsInput,
        creating,
        setUrlsInput,
        fetchJobs,
        selectJob,
        createJob,
        cancelJob,
        clearAllJobs,
        stopPolling,
    } = useJobStore();
    const { token } = useToken();

    useEffect(() => {
        fetchJobs();
        return () => stopPolling();
    }, [fetchJobs, stopPolling]);

    const handleCreate = async () => {
        try {
            await createJob();
            message.success('Задача создана');
        } catch (err: any) {
            message.error(err.message || 'Ошибка создания');
        }
    };

    const handleCancel = async (jobId: string) => {
        try {
            await cancelJob(jobId);
            message.success('Задача отменена');
        } catch (err) {
            message.error('Ошибка отмены');
        }
    };

    const handleClearAll = async () => {
        try {
            await clearAllJobs();
            message.success('Все задачи удалены');
        } catch (err) {
            message.error('Ошибка удаления');
        }
    };

    const handleSelectJob = async (jobId: string) => {
        try {
            await selectJob(jobId);
        } catch (err) {
            // Ошибка уже обработана в store
        }
    };

    const progress = activeJob ? {
        completed: activeJob.statistics.success + activeJob.statistics.error + activeJob.statistics.cancelled,
        total: activeJob.statistics.total,
        percent: activeJob.statistics.total > 0
            ? Math.round(((activeJob.statistics.success + activeJob.statistics.error + activeJob.statistics.cancelled) / activeJob.statistics.total) * 100)
            : 0,
    } : { completed: 0, total: 0, percent: 0 };

    const isFinished = (status: JobStatus) => {
        return ['completed', 'cancelled', 'failed'].includes(status);
    };

    return (
        <div style={{ padding: 24, maxWidth: 1200, margin: '0 auto' }}>
            <Title className={'title-font'} level={2}>Job Manager</Title>

            <Card style={{ marginBottom: 24 }}>
                <TextArea
                    rows={4}
                    placeholder="Введите URL-адреса (каждый с новой строки)&#10;https://example.com&#10;https://google.com"
                    value={urlsInput}
                    onChange={(e) => setUrlsInput(e.target.value)}
                    style={{ marginBottom: 12 }}
                />
                <Space>
                    <Button type="primary" onClick={handleCreate} loading={creating}>
                        Запустить проверку
                    </Button>
                    <Button onClick={fetchJobs}>Обновить список</Button>
                    <Button danger onClick={handleClearAll}>Очистить все</Button>
                </Space>
            </Card>

            <Card className={'title-font'} title={`Jobs list (${total})`} style={{ marginBottom: 24 }}>
                <Spin spinning={loading}>
                    <List
                        dataSource={jobs}
                        renderItem={(job) => (
                            <List.Item
                                style={{
                                    cursor: 'pointer',
                                    background: activeJobId === job.id ? token.colorPrimary : 'transparent',
                                    padding: '8px 12px',
                                    borderRadius: 4,
                                }}
                                onClick={() => handleSelectJob(job.id)}
                                actions={[
                                    <Tag color={STATUS_COLORS[job.status]}>
                                        {STATUS_LABELS[job.status]}
                                    </Tag>,
                                    <Button
                                        size="small"
                                        danger
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleCancel(job.id);
                                        }}
                                        disabled={isFinished(job.status)}
                                    >
                                        Отменить
                                    </Button>,
                                ]}
                            >
                                <List.Item.Meta
                                    title={
                                        <Space>
                                            <Text code>{job.id.slice(0, 8)}...</Text>
                                            <Text type="secondary">
                                                ✅ {job.successUrls} / ❌ {job.errorUrls}
                                            </Text>
                                        </Space>
                                    }
                                    description={
                                        <Space>
                                            <Text>Всего: {job.totalUrls}</Text>
                                            <Text type="secondary">
                                                {new Date(job.createdAt).toLocaleString()}
                                            </Text>
                                        </Space>
                                    }
                                />
                            </List.Item>
                        )}
                    />
                </Spin>
            </Card>

            {activeJob && (
                <Card  title={(<span className={'title-font'}>Details</span>)}>
                    <Spin spinning={loadingJob}>
                        <div style={{ marginBottom: 16 }}>
                            <Text>
                                Прогресс: {progress.completed} из {progress.total} обработано
                            </Text>
                            <Progress percent={progress.percent} />
                        </div>

                        <Tag color={STATUS_COLORS[activeJob.status]} style={{ marginBottom: 12 }}>
                            Статус: {STATUS_LABELS[activeJob.status]}
                        </Tag>

                        <div style={{ display: 'flex', gap: 24, marginBottom: 16, flexWrap: 'wrap' }}>
                            <Text type={'success'}>Успешно: {activeJob.statistics.success}</Text>
                            <Text type={'danger'}>Ошибки: {activeJob.statistics.error}</Text>
                            <Text>В процессе: {activeJob.statistics.inProgress}</Text>
                            <Text type={'secondary'}>Ожидают: {activeJob.statistics.pending}</Text>
                            <Text type={'warning'}>Отменены: {activeJob.statistics.cancelled}</Text>
                        </div>

                        <Divider>URLs</Divider>
                        <List
                            size="small"
                            dataSource={activeJob.urls}
                            renderItem={(url, idx) => (
                                <List.Item>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', flexWrap: 'wrap', gap: 4 }}>
                    <span style={{ wordBreak: 'break-all' }}>
                      {idx + 1}. {url.url}
                    </span>
                                        <Space wrap>
                                            <Tag color={
                                                url.status === 'success' ? 'green' :
                                                    url.status === 'error' ? 'red' :
                                                        url.status === 'in_progress' ? 'blue' :
                                                            url.status === 'cancelled' ? 'orange' : 'default'
                                            }>
                                                {url.status}
                                            </Tag>
                                            {url.httpStatus && <Tag>{url.httpStatus}</Tag>}
                                            {url.duration && <Text type="secondary">{url.duration}ms</Text>}
                                            {url.errorMessage && <Text type="danger">{url.errorMessage}</Text>}
                                        </Space>
                                    </div>
                                </List.Item>
                            )}
                        />

                        {/* Кнопка отмены */}
                        <Button
                            danger
                            onClick={() => handleCancel(activeJob.id)}
                            disabled={isFinished(activeJob.status)}
                            style={{ marginTop: 16 }}
                        >
                            Отменить задание
                        </Button>
                    </Spin>
                </Card>
            )}
        </div>
    );
}

export default App;