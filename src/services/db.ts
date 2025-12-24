import initSqlJs, { type Database } from 'sql.js';
import scDbAssetUrl from '../../assets/sc.db?url';

export interface Fragment {
    id: number;
    title: string;
    content: string;
    category: string;
    created_at: string;
}

interface TopicMenuEntry {
    value?: string;
}

interface TopicJsonPayload {
    showTitle?: string;
    highlightShowTitle?: string;
    articleContent?: string;
    type?: string;
    menuList?: TopicMenuEntry[];
    gmtCreate?: number | string;
    topicCreatedAt?: number | string;
    [key: string]: unknown;
}

class DatabaseService {
    private db: Database | null = null;
    private initialized = false;
    private assetBaseUrl: URL | null = null;
    private fragmentsCache: Fragment[] | null = null;

    private getAssetBaseUrl(): URL {
        if (!this.assetBaseUrl) {
            const runtimeBase = this.getRuntimeBaseHref();
            this.assetBaseUrl = new URL(import.meta.env.BASE_URL, runtimeBase);
        }
        return this.assetBaseUrl;
    }

    private getRuntimeBaseHref(): string {
        const sourceHref =
            (typeof document !== 'undefined' && document.baseURI) ||
            (typeof window !== 'undefined' && window.location.href) ||
            globalThis.location?.href ||
            'http://localhost/';

        try {
            const url = new URL(sourceHref);
            url.search = '';
            url.hash = '';

            if (!url.pathname.endsWith('/')) {
                const segments = url.pathname.split('/');
                const lastSegment = segments.filter(Boolean).pop() ?? '';

                if (lastSegment.includes('.')) {
                    url.pathname = url.pathname.replace(/[^/]*$/, '');
                } else {
                    url.pathname = `${url.pathname}/`;
                }
            }

            return url.toString();
        } catch {
            return sourceHref;
        }
    }

    private resolveAssetUrl(asset: string): string {
        return new URL(asset, this.getAssetBaseUrl()).toString();
    }

    async initialize(onProgress?: (progress: number) => void): Promise<void> {
        if (this.initialized) return;

        try {
            const SQL = await initSqlJs({
                locateFile: (file) => this.resolveAssetUrl(file),
            });

            const buffer = await this.fetchDatabaseWithProgress(onProgress);
            this.db = new SQL.Database(buffer);
            this.initialized = true;
            this.fragmentsCache = null;

            if (onProgress) {
                onProgress(100);
            }
        } catch (error) {
            console.error('Failed to initialize database:', error);
            throw error;
        }
    }

    getAllFragments(): Fragment[] {
        return [...this.ensureFragments()];
    }

    getFragmentsByCategory(category: string): Fragment[] {
        return this.ensureFragments().filter((fragment) => fragment.category === category);
    }

    getCategories(): string[] {
        const categories = new Set(
            this.ensureFragments()
                .map((fragment) => fragment.category)
                .filter((value) => Boolean(value))
        );

        return Array.from(categories).sort((a, b) => a.localeCompare(b, 'zh-CN'));
    }

    searchFragments(query: string): Fragment[] {
        const normalized = query.trim().toLowerCase();
        if (!normalized) {
            return this.getAllFragments();
        }

        return this.ensureFragments().filter(
            (fragment) =>
                fragment.title.toLowerCase().includes(normalized) ||
                fragment.content.toLowerCase().includes(normalized)
        );
    }

    private async fetchDatabaseWithProgress(onProgress?: (progress: number) => void): Promise<Uint8Array> {
        const response = await fetch(scDbAssetUrl);
        if (!response.ok) {
            throw new Error(`Failed to fetch database: ${response.statusText}`);
        }

        if (!response.body) {
            throw new Error('Response body is null');
        }

        const contentLength = response.headers.get('content-length');
        const total = contentLength ? parseInt(contentLength, 10) : 0;

        const reader = response.body.getReader();
        const chunks: Uint8Array[] = [];
        let receivedLength = 0;

        while (true) {
            const { done, value } = await reader.read();
            if (done || !value) break;

            chunks.push(value);
            receivedLength += value.length;

            if (total > 0 && onProgress) {
                onProgress((receivedLength / total) * 100);
            }
        }

        const buffer = new Uint8Array(receivedLength);
        let position = 0;
        for (const chunk of chunks) {
            buffer.set(chunk, position);
            position += chunk.length;
        }

        return buffer;
    }

    private ensureFragments(): Fragment[] {
        if (!this.db) {
            throw new Error('Database not initialized');
        }

        if (!this.fragmentsCache) {
            this.fragmentsCache = this.loadFragmentsFromDatabase();
        }

        return this.fragmentsCache;
    }

    private loadFragmentsFromDatabase(): Fragment[] {
        if (!this.db) {
            return [];
        }

        const results = this.db.exec(
            'SELECT id, topic_id, topic_json, created_at, topic_created_dt, topic_created_at FROM sc_topic ORDER BY id DESC'
        );

        if (results.length === 0) {
            return [];
        }

        const [{ columns, values }] = results;
        const fragments: Fragment[] = [];

        for (const row of values) {
            const record = this.mapRow(columns, row);
            const fragment = this.recordToFragment(record);
            if (fragment) {
                fragments.push(fragment);
            }
        }

        return fragments;
    }

    private mapRow(columns: string[], row: unknown[]): Record<string, unknown> {
        return columns.reduce<Record<string, unknown>>((acc, col, index) => {
            acc[col] = row[index];
            return acc;
        }, {});
    }

    private recordToFragment(record: Record<string, unknown>): Fragment | null {
        const payload = this.parseTopicJson(record.topic_json);
        if (!payload) {
            return null;
        }

        const id = this.parseNumber(record.id);
        const content =
            typeof payload.articleContent === 'string' ? payload.articleContent : '';
        const title = this.resolveTitle(payload, record.topic_id, id);
        const category = this.resolveCategory(payload);
        const createdAt = this.resolveCreatedAt(record, payload);

        if (id === null) {
            return null;
        }

        return {
            id,
            title,
            content,
            category,
            created_at: createdAt,
        };
    }

    private parseTopicJson(raw: unknown): TopicJsonPayload | null {
        if (typeof raw !== 'string') {
            return null;
        }

        try {
            const parsed = JSON.parse(raw);
            return typeof parsed === 'object' && parsed !== null ? parsed : null;
        } catch (error) {
            console.warn('Failed to parse topic_json payload', error);
            return null;
        }
    }

    private resolveTitle(
        payload: TopicJsonPayload,
        topicId: unknown,
        fallbackId: number | null
    ): string {
        const candidates = [payload.showTitle, payload.highlightShowTitle];

        for (const candidate of candidates) {
            if (typeof candidate === 'string') {
                const trimmed = candidate.trim();
                if (trimmed) {
                    return trimmed;
                }
            }
        }

        if (typeof topicId === 'string' && topicId.trim()) {
            return `话题 ${topicId.trim()}`;
        }

        if (fallbackId !== null) {
            return `话题 #${fallbackId}`;
        }

        return '未命名话题';
    }

    private resolveCategory(payload: TopicJsonPayload): string {
        if (Array.isArray(payload.menuList)) {
            for (const entry of payload.menuList) {
                if (entry && typeof entry.value === 'string') {
                    const value = entry.value.trim();
                    if (value) {
                        return value;
                    }
                }
            }
        }

        if (typeof payload.type === 'string' && payload.type.trim()) {
            return payload.type.trim();
        }

        return '未分类';
    }

    private resolveCreatedAt(
        record: Record<string, unknown>,
        payload: TopicJsonPayload
    ): string {
        const createdAtColumns = ['created_at', 'topic_created_dt'];
        for (const column of createdAtColumns) {
            const value = record[column];
            if (typeof value === 'string' && value.trim()) {
                return value;
            }
        }

        const timestampCandidates = [
            this.parseNumber(record.topic_created_at),
            this.parseNumber(payload.topicCreatedAt),
            this.parseNumber(payload.gmtCreate),
        ];

        for (const candidate of timestampCandidates) {
            const iso = this.formatTimestamp(candidate);
            if (iso) {
                return iso;
            }
        }

        return '';
    }

    private parseNumber(value: unknown): number | null {
        if (typeof value === 'number' && Number.isFinite(value)) {
            return value;
        }

        if (typeof value === 'string') {
            const parsed = Number(value);
            return Number.isFinite(parsed) ? parsed : null;
        }

        return null;
    }

    private formatTimestamp(value: number | null | undefined): string {
        if (typeof value !== 'number' || !Number.isFinite(value)) {
            return '';
        }

        const milliseconds = value > 1e12 ? value : value * 1000;
        const date = new Date(milliseconds);

        if (Number.isNaN(date.getTime())) {
            return '';
        }

        return date.toISOString();
    }
}

export const dbService = new DatabaseService();
