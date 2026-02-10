import { AppService } from './app.service';
import { AnalysisService } from './analysis/analysis.service';
export declare class AppController {
    private readonly appService;
    private readonly analysisService;
    private readonly logger;
    constructor(appService: AppService, analysisService: AnalysisService);
    getHello(): string;
    uploadAndAnalyze(file: any): Promise<any>;
}
