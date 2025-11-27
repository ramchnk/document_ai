import React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { MarkdownRenderer } from './markdown-renderer';

type Chapter = {
  title: string;
  content: string;
};

const parseOutline = (content: string): Chapter[] => {
  if (!content) return [];

  const chapters: Chapter[] = [];
  const lines = content.split('\n');
  let currentChapter: Chapter | null = null;

  lines.forEach((line) => {
    const trimmedLine = line.trim();
    if (trimmedLine.toLowerCase().startsWith('chapter') || /^\d+\.\s/.test(trimmedLine)) {
      if (currentChapter) {
        chapters.push(currentChapter);
      }
      currentChapter = { title: trimmedLine, content: '' };
    } else if (currentChapter) {
      currentChapter.content += line + '\n';
    }
  });

  if (currentChapter) {
    chapters.push(currentChapter);
  }

  return chapters;
};


export function ArticleOutlineAccordion({ content }: { content: string }) {
  const chapters = React.useMemo(() => parseOutline(content), [content]);

  if (chapters.length === 0) {
    return null;
  }

  return (
    <Accordion type="multiple" className="w-full rounded-lg border bg-card text-card-foreground shadow-sm animate-in fade-in-50">
      {chapters.map((chapter, index) => (
        <AccordionItem value={`item-${index}`} key={index} className={index === chapters.length - 1 ? 'border-b-0' : ''}>
          <AccordionTrigger className="p-6 text-left font-headline hover:no-underline">
            {chapter.title}
          </AccordionTrigger>
          <AccordionContent className="px-6">
            <MarkdownRenderer content={chapter.content} isAccordionContent={true} />
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
