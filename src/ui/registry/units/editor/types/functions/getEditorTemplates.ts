export type GetEditorTemplatesArgs = {
    connectionId?: string;
    apiConnectionId?: string | null;
    datasetId?: string;
    columns?: string[];
};

export type GetEditorTemplatesResponse = Array<{
    qa: string;
    type: string;
    name: string;
    data: Record<string, unknown>;
}>;
