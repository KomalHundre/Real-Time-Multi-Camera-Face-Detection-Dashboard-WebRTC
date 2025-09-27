// Summarize alerts
'use server';

/**
 * @fileOverview Summarizes face detection alerts for administrators.
 *
 * - summarizeAlerts - A function that generates a summary of face detection alerts.
 * - SummarizeAlertsInput - The input type for the summarizeAlerts function.
 * - SummarizeAlertsOutput - The return type for the summarizeAlerts function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeAlertsInputSchema = z.object({
  alerts: z.array(
    z.object({
      cameraId: z.string(),
      timestamp: z.string().datetime(),
      details: z.string().optional(),
    })
  ).describe('An array of face detection alerts.'),
});

export type SummarizeAlertsInput = z.infer<typeof SummarizeAlertsInputSchema>;

const SummarizeAlertsOutputSchema = z.object({
  summary: z.array(z.object({
    cameraName: z.string().describe('The name of the camera for which the alerts are being summarized.'),
    alerts: z.array(z.string().describe('A list of summary points for the alerts from this camera.')),
    pattern: z.string().optional().describe('Any notable pattern or security concern observed for this camera.'),
  })).describe('A structured summary of face detection alerts, grouped by camera.'),
});


export type SummarizeAlertsOutput = z.infer<typeof SummarizeAlertsOutputSchema>;

export async function summarizeAlerts(input: SummarizeAlertsInput): Promise<SummarizeAlertsOutput> {
  return summarizeAlertsFlow(input);
}

const summarizeAlertsPrompt = ai.definePrompt({
  name: 'summarizeAlertsPrompt',
  input: {schema: z.object({ alertsJson: z.string() })},
  output: {schema: SummarizeAlertsOutputSchema},
  prompt: `You are an AI assistant helping an administrator summarize face detection alerts. Your output must be structured JSON.

  Analyze the following alerts and provide a concise, point-wise summary for each camera. Group the alerts by camera. For each camera, also identify and describe any potential security concerns or suspicious patterns (e.g., multiple alerts in a short time, alerts after hours).

  Alerts:
  {{{alertsJson}}}
  `, 
});

const summarizeAlertsFlow = ai.defineFlow(
  {
    name: 'summarizeAlertsFlow',
    inputSchema: SummarizeAlertsInputSchema,
    outputSchema: SummarizeAlertsOutputSchema,
  },
  async input => {
    const alertsJson = JSON.stringify(input.alerts, null, 2);
    const {output} = await summarizeAlertsPrompt({ alertsJson });
    return output!;
  }
);
