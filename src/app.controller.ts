import { Controller, Get, Post, UploadedFile, UseInterceptors, BadRequestException, Logger } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { AppService } from './app.service';
import { AnalysisService } from './analysis/analysis.service';

@Controller()
export class AppController {
  private readonly logger = new Logger(AppController.name);
  constructor(
    private readonly appService: AppService,
    private readonly analysisService: AnalysisService,
  ) {}

  @Get('hello')
  getHello(): string {
    return this.appService.getHello();
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('image'))
  async uploadAndAnalyze(@UploadedFile() file: any) {
    if (!file) {
      this.logger.warn('Upload attempt without file');
      throw new BadRequestException('Image file is required');
    }

    this.logger.log(`Received cheque for analysis: ${file.originalname} (${file.size} bytes)`);

    // Direct Extraction using GPT-4o Vision (replacing OCR + Analysis pipeline)
    const result = await this.analysisService.extractChequeData(file.buffer);

    this.logger.log(`Extraction complete for ${file.originalname}. Origin: ${result.origin}`);
    return result;
  }
}
