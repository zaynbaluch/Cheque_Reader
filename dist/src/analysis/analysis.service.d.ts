import { ConfigService } from '@nestjs/config';
export declare class AnalysisService {
    private configService;
    private readonly logger;
    private openai;
    constructor(configService: ConfigService);
    extractChequeData(imageBuffer: Buffer): Promise<any>;
    analyzeText(text: string): Promise<string>;
}
