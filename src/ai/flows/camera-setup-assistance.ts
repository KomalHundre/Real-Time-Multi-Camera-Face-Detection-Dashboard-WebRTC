'use server';

/**
 * @fileOverview This file defines a Genkit flow for assisting new users with setting up their laptop camera settings.
 *
 * It includes:
 * - `cameraSetupAssistance`: An async function that takes no input and returns a CameraSettingsOutput object.
 * - `CameraSettingsOutput`: The output type representing the detected camera settings (FPS, resolution).
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CameraSettingsOutputSchema = z.object({
  fps: z.number().describe('The frames per second of the camera.'),
  resolution: z.string().describe('The resolution of the camera, e.g., 1920x1080.'),
});
export type CameraSettingsOutput = z.infer<typeof CameraSettingsOutputSchema>;

export async function cameraSetupAssistance(): Promise<CameraSettingsOutput> {
  return cameraSetupAssistanceFlow();
}

const prompt = ai.definePrompt({
  name: 'cameraSetupAssistancePrompt',
  prompt: `You are an AI assistant helping a user set up their laptop camera for a video streaming application.
    Your task is to determine the optimal FPS and resolution for the camera, balancing video quality and performance.

    Respond with only JSON that contains the optimal FPS and resolution. Here is the format:
    { \"fps\": <number>, \"resolution\": \"<width>x<height>\" }

    Assume the camera is a standard laptop webcam.
    Do not include any other text or explanation.`,
  output: {schema: CameraSettingsOutputSchema},
});

const cameraSetupAssistanceFlow = ai.defineFlow({
  name: 'cameraSetupAssistanceFlow',
  inputSchema: z.void(),
  outputSchema: CameraSettingsOutputSchema,
}, async () => {
  // In a real implementation, this flow would:
  // 1. Access the user's laptop camera (with permission).
  // 2. Analyze the camera's capabilities.
  // 3. Determine the optimal FPS and resolution.
  // For now, we'll return hardcoded values.

  // const fakeCameraInfo = {
  //   "deviceId": "xxxxxxxx",
  //   "label": "My Laptop Camera",
  //   "facingMode": "user",
  //   "frameRate": { min: 10, max: 30 },
  //   "width": { min: 640, max: 1920 },
  //   "height": { min: 480, max: 1080 },
  // }

  const {output} = await prompt({});
  return output!;
});
