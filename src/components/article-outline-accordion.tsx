import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MarkdownRenderer } from './markdown-renderer';
import { BookMarked } from 'lucide-react';

export function ArticleOutlineDisplay({ content }: { content: string }) {
  if (!content) {
    return null;
  }

  return (
    <Card className="animate-in fade-in-50">
        <CardHeader>
            <CardTitle className="flex items-center gap-2 font-headline text-xl">
                <BookMarked className="h-5 w-5" />
                Article Outline
            </CardTitle>
        </CardHeader>
        <CardContent>
            <MarkdownRenderer content={content} isAccordionContent={true} />
        </CardContent>
    </Card>
  );
}
