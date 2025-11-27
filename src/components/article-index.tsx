import React from 'react';
import { List } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ScrollArea } from './ui/scroll-area';

type ArticleIndexProps = {
  content: string;
};

type Heading = {
  level: number;
  text: string;
  id: string;
};

const slugify = (text: string) => {
  return text
    .toString()
    .toLowerCase()
    .replace(/\s+/g, '-') // Replace spaces with -
    .replace(/[^\w\-]+/g, '') // Remove all non-word chars
    .replace(/\-\-+/g, '-') // Replace multiple - with single -
    .replace(/^-+/, '') // Trim - from start of text
    .replace(/-+$/, ''); // Trim - from end of text
};

export function ArticleIndex({ content }: ArticleIndexProps) {
  const headings = React.useMemo(() => {
    const lines = content.split('\n');
    const extractedHeadings: Heading[] = [];

    lines.forEach((line) => {
      const trimmedLine = line.trim();
      if (trimmedLine.toLowerCase().startsWith('chapter') || /^\d+\.\s/.test(trimmedLine)) {
        const text = trimmedLine;
        extractedHeadings.push({ level: 1, text, id: slugify(text) });
      } else if (trimmedLine.startsWith('## ')) {
        const text = trimmedLine.substring(3);
        extractedHeadings.push({ level: 2, text, id: slugify(text) });
      } else if (trimmedLine.startsWith('### ')) {
        const text = trimmedLine.substring(4);
        extractedHeadings.push({ level: 3, text, id: slugify(text) });
      }
    });

    return extractedHeadings;
  }, [content]);

  if (headings.length === 0) {
    return null;
  }
  
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <Card className="animate-in fade-in-50 sticky top-20">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-headline text-xl">
          <List className="h-5 w-5" />
          Index
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[calc(100vh-20rem)]">
            <ul className="space-y-2 pr-4">
            {headings.map(({ level, text, id }, index) => (
                <li key={index} style={{ marginLeft: `${(level - 1) * 1}rem` }}>
                <a
                    href={`#${id}`}
                    onClick={(e) => handleLinkClick(e, id)}
                    className="text-sm text-muted-foreground hover:text-foreground hover:underline transition-colors"
                >
                    {text}
                </a>
                </li>
            ))}
            </ul>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
