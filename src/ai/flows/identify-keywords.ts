'use server';

/**
 * @fileOverview This file defines a Genkit flow to identify and extract keywords and phrases from an article.
 *
 * - `identifyKeywords`: A function that takes the article content as input and returns a list of keywords.
 * - `IdentifyKeywordsInput`: The input type for the `identifyKeywords` function, which is the article content.
 * - `IdentifyKeywordsOutput`: The output type for the `identifyKeywords` function, which is a list of keywords.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyKeywordsInputSchema = z.string().describe('The content of the article from which keywords need to be extracted.');
export type IdentifyKeywordsInput = z.infer<typeof IdentifyKeywordsInputSchema>;

const IdentifyKeywordsOutputSchema = z.array(z.string()).describe('A list of keywords and phrases extracted from the article content.');
export type IdentifyKeywordsOutput = z.infer<typeof IdentifyKeywordsOutputSchema>;

/**
 * Extracts keywords from the provided article content.
 * @param input The article content.
 * @returns A promise that resolves to a list of keywords.
 */
export async function identifyKeywords(input: IdentifyKeywordsInput): Promise<IdentifyKeywordsOutput> {
  return identifyKeywordsFlow(input);
}

const identifyKeywordsPrompt = ai.definePrompt({
  name: 'identifyKeywordsPrompt',
  input: {schema: IdentifyKeywordsInputSchema},
  output: {schema: IdentifyKeywordsOutputSchema},
  prompt: `You are an expert in identifying key words and phrases from text.
  Please analyze the following article content and extract the most relevant keywords and phrases that represent the main topics covered in the document.
  Return a JSON array containing the keywords and phrases.
  Article Content: {{{$input}}}`, // Use {{$input}} to pass the entire input string
});

const identifyKeywordsFlow = ai.defineFlow(
  {
    name: 'identifyKeywordsFlow',
    inputSchema: IdentifyKeywordsInputSchema,
    outputSchema: IdentifyKeywordsOutputSchema,
  },
  async input => {
    const {output} = await identifyKeywordsPrompt(input);
    return output!;
  }
);
