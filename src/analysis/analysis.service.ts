import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

@Injectable()
export class AnalysisService {
  private readonly logger = new Logger(AnalysisService.name);
  private openai: OpenAI;

  constructor(private configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENAI_API_KEY');
    this.openai = new OpenAI({ apiKey });
  }

  async extractChequeData(imageBuffer: Buffer): Promise<any> {
    this.logger.log('Starting direct cheque extraction using GPT-4o Vision');
    
    try {
      const base64Image = imageBuffer.toString('base64');
      const startTime = Date.now();

      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: `You are an expert document parser specializing in global financial instruments. Your task is to extract structured information from cheque images from any country (e.g., USA, Canada, France, India, Pakistan, UK, etc.).
            
            Return a JSON object with the following structure:
            {
              "isCheque": boolean,
              "confidence": number (0-1),
              "origin": "Canada" | "France" | "USA" | "India" | "Pakistan" | "UK" | "Other",
              "countryCode": string (ISO 3166-1 alpha-2),
              "data": {
                "serialNumber": string | null,
                "accountNumber": string | null,
                "bankName": string | null,
                "payor": {
                  "name": string | null,
                  "address": string | null
                },
                "payee": string | null,
                "amount": {
                  "numeric": number | null,
                  "currency": string | null (e.g., "USD", "CAD", "EUR", "INR", "PKR"),
                  "written": string | null
                },
                "date": string | null (ISO 8601 format if possible),
                "isSigned": boolean,
                "regionalFields": {
                  "transitNumber": string | null (Canada),
                  "institutionNumber": string | null (Canada),
                  "routingNumber": string | null (USA/Generic),
                  "iban": string | null (Europe/Global),
                  "ifsc": string | null (India),
                  "sortCode": string | null (UK/Ireland),
                  "san": string | null (Specific regions)
                }
              },
              "unclearFields": string[],
              "notes": string | null
            }

            Rules:
            1. If the image is NOT a cheque, set "isCheque" to false and provide details in "notes".
            2. If a field is present but completely unreadable, mark it as null and add to "unclearFields".
            3. For Canada (CPA 006): Extract Transit (5 digits), Institution (3 digits), and Account.
            4. For France/Europe: Prioritize IBAN/RIB and Serial.
            5. For USA: Extract Routing (9 digits) and Account.
            6. For India: Extract IFSC and Account.
            7. For Pakistan: Extract Account and Serial; use Pakistani Rupee (PKR).
            8. Always attempt to identify the Bank Name and Currency from the visual cues.`,
          },
          {
            role: 'user',
            content: [
              { type: 'text', text: 'Please extract all available information from this cheque image.' },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/png;base64,${base64Image}`,
                },
              },
            ],
          },
        ],
        response_format: { type: 'json_object' },
      });

      const duration = Date.now() - startTime;
      this.logger.log(`Cheque extraction completed in ${duration}ms`);

      const content = response.choices[0].message.content;
      return JSON.parse(content || '{}');
    } catch (error) {
      this.logger.error(`GPT-4o Vision Error: ${error.message}`);
      throw new InternalServerErrorException('Failed to extract cheque data using Vision API');
    }
  }

  async analyzeText(text: string): Promise<string> {
    // Keep for backward compatibility or general analysis
    if (!text || text.trim().length === 0) {
      return 'No text provided for analysis.';
    }

    this.logger.log(`Starting critical analysis of text (${text.length} characters)`);
    
    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-4o',
        messages: [
          {
            role: 'system',
            content: 'You are a critical thinker. Your task is to analyse the following text critically and provide a concise, insightful response.',
          },
          {
            role: 'user',
            content: `Please analyse this text critically:\n\n${text}`,
          },
        ],
      });

      return response.choices[0].message.content || 'Analysis returned no content.';
    } catch (error) {
      this.logger.error(`OpenAI Analysis Error: ${error.message}`);
      throw new InternalServerErrorException('Failed to analyze text');
    }
  }
}
