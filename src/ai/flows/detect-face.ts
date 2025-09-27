'use server';
/**
 * @fileOverview A face detection AI flow.
 *
 * - detectFace - A function that handles the face detection process.
 * - DetectFaceInput - The input type for the detectFace function.
 * - DetectFaceOutput - The return type for the detectFace function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const DetectFaceInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo from the camera feed, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
    ),
});
export type DetectFaceInput = z.infer<typeof DetectFaceInputSchema>;

const BoundingBoxSchema = z.object({
  x: z.number().describe('The x-coordinate of the top-left corner of the box, as a percentage of image width.'),
  y: z.number().describe('The y-coordinate of the top-left corner of the box, as a percentage of image height.'),
  width: z.number().describe('The width of the box, as a percentage of image width.'),
  height: z.number().describe('The height of the box, as a percentage of image height.'),
});

const DetectFaceOutputSchema = z.object({
  faceDetected: z.boolean().describe('Whether or not a face was detected in the input image.'),
  details: z.string().describe('A brief description of the detection event.'),
  boundingBox: BoundingBoxSchema.optional().describe('The bounding box of the detected face.'),
});
export type DetectFaceOutput = z.infer<typeof DetectFaceOutputSchema>;

export async function detectFace(input: DetectFaceInput): Promise<DetectFaceOutput> {
  return detectFaceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectFacePrompt',
  input: {schema: DetectFaceInputSchema},
  output: {schema: DetectFaceOutputSchema},
  prompt: `You are an AI security assistant. Your task is to determine if there is a human face present in the provided image and provide its bounding box.
  
  If a face is detected, respond with 'faceDetected: true' and a short, neutral description like "Face detected." or "Unrecognized face detected.". Also provide the bounding box of the face as percentages.
  If no face is detected, respond with 'faceDetected: false' and an empty details string, and no boundingBox.
  
  Do not identify individuals or guess their emotional state. Only detect the most prominent face.
  
  Image: {{media url=photoDataUri}}`,
});

const detectFaceFlow = ai.defineFlow(
  {
    name: 'detectFaceFlow',
    inputSchema: DetectFaceInputSchema,
    outputSchema: DetectFaceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
