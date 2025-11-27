'use server';

/**
 * @fileOverview Summarizes the abstract of an article.
 *
 * - summarizeAbstract - A function that summarizes the abstract.
 * - SummarizeAbstractInput - The input type for the summarizeAbstract function.
 * - SummarizeAbstractOutput - The return type for the summarizeAbstract function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeAbstractInputSchema = z.object({
  abstract: z.string().describe('The abstract of the article to summarize.'),
});
export type SummarizeAbstractInput = z.infer<typeof SummarizeAbstractInputSchema>;

const SummarizeAbstractOutputSchema = z.object({
  summary: z.string().describe('A concise summary of the abstract.'),
});
export type SummarizeAbstractOutput = z.infer<typeof SummarizeAbstractOutputSchema>;

export async function summarizeAbstract(input: SummarizeAbstractInput): Promise<SummarizeAbstractOutput> {
  return summarizeAbstractFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeAbstractPrompt',
  input: {schema: SummarizeAbstractInputSchema},
  output: {schema: SummarizeAbstractOutputSchema},
  prompt: `Summarize the following abstract in a concise manner:\n\n{{{abstract}}}`,
});

const summarizeAbstractFlow = ai.defineFlow(
  {
    name: 'summarizeAbstractFlow',
    inputSchema: SummarizeAbstractInputSchema,
    outputSchema: SummarizeAbstractOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
