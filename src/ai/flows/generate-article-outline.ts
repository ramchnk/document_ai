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
  prompt: `You are an expert article outline generator. Given a document, create a detailed article outline.
Start each main section with a numbered heading, like "1. Introduction", "2. Background", etc.
For each chapter, include several sub-headers (using markdown '##' and '###').
Under each sub-header, write a descriptive paragraph followed by a few key bullet points summarizing the main ideas.
Ensure the output is a mix of well-structured paragraphs and bullet lists.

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
