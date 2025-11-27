'use server';

/**
 * @fileOverview A flow that summarizes a large document section by section to avoid exceeding model response limits.
 *
 * - summarizeDocument - A function that takes a large document and returns a structured summary.
 * - SummarizeDocumentInput - The input type for the summarizeDocument function.
 * - SummarizeDocumentOutput - The return type for the summarizeDocument function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeDocumentInputSchema = z.object({
  documentText: z
    .string()
    .describe('The plain text document to generate an outline from.'),
});
export type SummarizeDocumentInput = z.infer<typeof SummarizeDocumentInputSchema>;

const SummarizeDocumentOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'The generated summary, structured as a markdown document with headings and bullet points.'
    ),
});
export type SummarizeDocumentOutput = z.infer<typeof SummarizeDocumentOutputSchema>;

export async function summarizeDocument(
  input: SummarizeDocumentInput
): Promise<SummarizeDocumentOutput> {
  return summarizeDocumentFlow(input);
}

const summarizeSectionPrompt = ai.definePrompt({
  name: 'summarizeSectionPrompt',
  input: {
    schema: z.object({
      sectionContent: z.string(),
    }),
  },
  prompt: `You are an expert content structurer. Your task is to analyze the following section of a document and extract its key information.

Follow these instructions precisely:
1.  Identify the main heading or topic of this section.
2.  Under the heading, extract the most important sentences from the text that summarize the core ideas.
3.  Identify and list key takeaways or supporting details as a bulleted list.
4.  **Crucially, you MUST use the exact wording from the provided text. DO NOT rewrite, rephrase, or generate new content.** Your job is to extract, not to create.
5.  Format your output using Markdown (e.g., '## Heading', '- Bullet point').

Section Content:
{{{sectionContent}}}
`,
});

const summarizeDocumentFlow = ai.defineFlow(
  {
    name: 'summarizeDocumentFlow',
    inputSchema: SummarizeDocumentInputSchema,
    outputSchema: SummarizeDocumentOutputSchema,
  },
  async input => {
    // Split the document into manageable sections based on headings or double newlines.
    const sections = input.documentText.split(/\n\s*\n/);
    let fullSummary = '';

    for (const section of sections) {
      if (section.trim().length < 50) continue; // Skip very short sections

      const {output} = await summarizeSectionPrompt({
        sectionContent: section,
      });

      if (output) {
        fullSummary += output + '\n\n';
      }
    }

    if (!fullSummary) {
      // Fallback for documents without clear sections
      const {output} = await summarizeSectionPrompt({
        sectionContent: input.documentText,
      });
      fullSummary = output || 'Could not generate a summary.';
    }

    return {summary: fullSummary};
  }
);
