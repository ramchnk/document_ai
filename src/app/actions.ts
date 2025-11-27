"use server";

import { generateArticleOutline } from "@/ai/flows/generate-article-outline";
import { identifyKeywords } from "@/ai/flows/identify-keywords";
import { generateArticleTitle } from "@/ai/flows/generate-article-title";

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
    const [titleResult, outlineResult, keywordsResult] = await Promise.all([
      generateArticleTitle({ documentText }),
      generateArticleOutline({ documentText }),
      identifyKeywords(documentText),
    ]);

    return {
      title: titleResult.title,
      outline: outlineResult.outline,
      keywords: keywordsResult,
    };
  } catch (error) {
    console.error("Error in generateArticleAction:", error);
    if (error instanceof Error) {
      if (error.message.includes("503")) {
        return { error: "The AI model is currently overloaded. Please try again in a few moments." };
      }
      return { error: error.message };
    }
    return { error: "An unexpected error occurred while generating the article." };
  }
}
