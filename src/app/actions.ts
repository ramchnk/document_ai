
"use server";

import { generateArticleOutline } from "@/ai/flows/generate-article-outline";
import { identifyKeywords } from "@/ai/flows/identify-keywords";

type ActionResult = {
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
    const [outlineResult, keywordsResult] = await Promise.all([
      generateArticleOutline({ documentText }),
      identifyKeywords(documentText),
    ]);

    return {
      outline: outlineResult.outline,
      keywords: keywordsResult,
    };
  } catch (error) {
    console.error("Error in generateArticleAction:", error);
    if (error instanceof Error) {
      return { error: error.message };
    }
    return { error: "An unexpected error occurred while generating the article." };
  }
}
