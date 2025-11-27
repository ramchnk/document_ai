"use server";

import { generateArticleOutline } from "@/ai/flows/generate-article-outline";
import { identifyKeywords } from "@/ai/flows/identify-keywords";
import { generateArticleTitle } from "@/ai/flows/generate-article-title";
import { summarizeDocument } from "@/ai/flows/summarize-document";

type ActionResult = {
  title?: string;
  outline?: string;
  keywords?: string[];
  error?: string;
};

export async function generateArticleAction(
  documentText: string
): Promise<ActionResult> {
  if (!documentText) {
    return { error: "Document text is required." };
  }

  try {
    // Use the new summarization flow for the outline
    const [titleResult, outlineResult, keywordsResult] = await Promise.all([
      generateArticleTitle({ documentText }),
      summarizeDocument({ documentText }), 
      identifyKeywords(documentText),
    ]);

    return {
      title: titleResult.title,
      outline: outlineResult.summary, // The output is now a summary
      keywords: keywordsResult,
    };
  } catch (error) {
    console.error("Error in generateArticleAction:", error);
    if (error instanceof Error) {
      if (error.message.includes("503")) {
        return { error: "The AI model is currently overloaded. Please try again in a few moments." };
      }
      return { error: "An unexpected response was received from the server. The document may be too large to process." };
    }
    return { error: "An unexpected error occurred while generating the article." };
  }
}
