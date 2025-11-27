'use server';

/**
 * @fileOverview A flow that generates a detailed article outline from plain text content.
 *
 * - generateArticleOutline - A function that generates a detailed article outline.
 * - GenerateArticleOutlineInput - The input type for the generateArticleOutline function.
 * - GenerateArticleOutlineOutput - The return type for the generateArticleOutline function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateArticleOutlineInputSchema = z.object({
  documentText: z
    .string()
    .describe('The plain text document to generate an outline from.'),
});

export type GenerateArticleOutlineInput = z.infer<typeof GenerateArticleOutlineInputSchema>;

const GenerateArticleOutlineOutputSchema = z.object({
  outline: z
    .string()
    .describe('The generated article outline with chapters, subchapters, and bullet points.'),
});

export type GenerateArticleOutlineOutput = z.infer<typeof GenerateArticleOutlineOutputSchema>;

export async function generateArticleOutline(
  input: GenerateArticleOutlineInput
): Promise<GenerateArticleOutlineOutput> {
  return generateArticleOutlineFlow(input);
}

const generateArticleOutlinePrompt = ai.definePrompt({
  name: 'generateArticleOutlinePrompt',
  input: {schema: GenerateArticleOutlineInputSchema},
  output: {schema: GenerateArticleOutlineOutputSchema},
  prompt: `You are an expert article outline generator. Given a document, create a detailed outline with at least five sub-headers and bullet points for each chapter.

Document:
{{{documentText}}}`,
});

const generateArticleOutlineFlow = ai.defineFlow(
  {
    name: 'generateArticleOutlineFlow',
    inputSchema: GenerateArticleOutlineInputSchema,
    outputSchema: GenerateArticleOutlineOutputSchema,
  },
  async input => {
    const {output} = await generateArticleOutlinePrompt(input);
    return output!;
  }
);
