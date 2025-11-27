import { config } from 'dotenv';
config();

import '@/ai/flows/generate-article-outline.ts';
import '@/ai/flows/summarize-abstract.ts';
import '@/ai/flows/identify-keywords.ts';
import '@/ai/flows/generate-article-title.ts';
import '@/ai/flows/summarize-document.ts';
