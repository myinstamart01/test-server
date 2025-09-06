export interface UpdateConfigRequest {
    config: Record<string, any>;
}

export interface UpdateConfigResponse {
    success: boolean;
    message: string;
}