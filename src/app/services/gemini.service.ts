import { Injectable } from '@angular/core';
import { GoogleGenerativeAI, GenerativeModel, Content, Part, InlineDataPart } from "@google/generative-ai";
import { ScheduleItem, TAILWIND_COLORS } from '../models/schedule.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class GeminiService {
  private genAI: GoogleGenerativeAI;
  private model: GenerativeModel;

  constructor() {
    this.genAI = new GoogleGenerativeAI(environment.geminiApiKey);
    this.model = this.genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      generationConfig: { responseMimeType: "application/json" }
    });
  }

  async generateSchedule(prompt: string): Promise<ScheduleItem[]> {
    const fullPrompt = `Generate a daily schedule for a child based on this context: "${prompt}". 
      Ensure times are in 24-hour "HH:mm" format. 
      The schedule should be sequential. 
      Assign a suitable emoji for each activity.
      The output should be a JSON array of objects with the following properties: title, startTime, endTime, icon.`;

    try {
      const result = await this.model.generateContent(fullPrompt);
      const response = result.response;
      const rawData = JSON.parse(response.text());

      // Enhance with local data (IDs and Colors)
      const processedData: ScheduleItem[] = rawData.map((item: any, index: number) => ({
        id: crypto.randomUUID(),
        title: item.title,
        startTime: item.startTime,
        endTime: item.endTime,
        icon: item.icon,
        color: TAILWIND_COLORS[index % TAILWIND_COLORS.length]
      }));

      return processedData;

    } catch (error) {
      console.error("Gemini API Error:", error);
      throw new Error("Failed to generate schedule");
    }
  }
}
