'use server';

/**
 * @fileOverview A flow that generates an article title from plain text content.
 *
 * - generateArticleTitle - A function that generates an article title.
 * - GenerateArticleTitleInput - The input type for the generateArticleTitle function.
 * - GenerateArticleTitleOutput - The return type for the generateArticleTitle function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateArticleTitleInputSchema = z.object({
  documentText: z
    .string()
    .describe('The plain text document to generate a title from.'),
});

export type GenerateArticleTitleInput = z.infer<typeof GenerateArticleTitleInputSchema>;

const GenerateArticleTitleOutputSchema = z.object({
  title: z
    .string()
    .describe('The generated article title.'),
});

export type GenerateArticleTitleOutput = z.infer<typeof GenerateArticleTitleOutputSchema>;

export async function generateArticleTitle(
  input: GenerateArticleTitleInput
): Promise<GenerateArticleTitleOutput> {
  return generateArticleTitleFlow(input);
}

const generateArticleTitlePrompt = ai.definePrompt({
  name: 'generateArticleTitlePrompt',
  input: {schema: GenerateArticleTitleInputSchema},
  output: {schema: GenerateArticleTitleOutputSchema},
  prompt: `You are an expert copywriter. Based on the following document, generate a compelling and concise title for the article.

Document:
{{{documentText}}}`,
});

const generateArticleTitleFlow = ai.defineFlow(
  {
    name: 'generateArticleTitleFlow',
    inputSchema: GenerateArticleTitleInputSchema,
    outputSchema: GenerateArticleTitleOutputSchema,
  },
  async input => {
    const {output} = await generateArticleTitlePrompt(input);
    return output!;
  }
);
