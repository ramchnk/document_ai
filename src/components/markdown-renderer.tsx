import React from 'react';

type MarkdownRendererProps = {
  content: string;
  isAccordionContent?: boolean;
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

const processLine = (line: string, key: number) => {
  const parts = line.split(/(\*\*.*?\*\*|\*.*?\*)/g);
  return (
    <React.Fragment key={key}>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('*') && part.endsWith('*')) {
          return <em key={i}>{part.slice(1, -1)}</em>;
        }
        return part;
      })}
    </React.Fragment>
  );
};

export function MarkdownRenderer({ content, isAccordionContent = false }: MarkdownRendererProps) {
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  let listItems: string[] = [];

  const flushList = () => {
    if (listItems.length > 0) {
      elements.push(
        <ul key={`ul-${elements.length}`} className="list-disc space-y-2 pl-6 my-4">
          {listItems.map((item, index) => (
            <li key={index}>{processLine(item, index)}</li>
          ))}
        </ul>
      );
      listItems = [];
    }
  };

  lines.forEach((line, index) => {
    const trimmedLine = line.trim();
    const id = isAccordionContent ? undefined : slugify(trimmedLine);

    if (trimmedLine.toLowerCase().startsWith('chapter') || /^\d+\.\s/.test(trimmedLine)) {
        flushList();
        const headingText = trimmedLine;
        elements.push(<h2 id={id} key={index} className="font-headline text-3xl font-bold mt-10 mb-4 border-b pb-3 scroll-mt-24">{processLine(headingText, index)}</h2>);
    } else if (trimmedLine.startsWith('### ')) {
      flushList();
      const headingText = trimmedLine.substring(4);
      elements.push(<h4 id={id} key={index} className="font-headline text-xl font-bold mt-6 mb-2 border-b pb-1 scroll-mt-24">{processLine(headingText, index)}</h4>);
    } else if (trimmedLine.startsWith('## ')) {
      flushList();
      const headingText = trimmedLine.substring(3);
      elements.push(<h3 id={id} key={index} className="font-headline text-2xl font-semibold mt-8 mb-3 border-b pb-2 scroll-mt-24">{processLine(headingText, index)}</h3>);
    } else if (trimmedLine.startsWith('# ')) {
      flushList();
      const headingText = trimmedLine.substring(2);
      elements.push(<h2 id={id} key={index} className="font-headline text-3xl font-bold mt-10 mb-4 border-b pb-3 scroll-mt-24">{processLine(headingText, index)}</h2>);
    } else if (trimmedLine.startsWith('* ') || trimmedLine.startsWith('- ')) {
      listItems.push(trimmedLine.substring(2));
    } else if (trimmedLine === '') {
      flushList();
       if (elements.length > 0 && typeof elements[elements.length - 1] !== 'string') {
          elements.push(<br key={`br-${index}`} />);
       }
    } else {
      flushList();
      elements.push(<p key={index} className="leading-relaxed my-2">{processLine(line, index)}</p>);
    }
  });

  flushList(); // Flush any remaining list items

  // Filter out multiple <br> tags
  const finalElements = elements.reduce((acc, current, i) => {
    const previous = acc[acc.length - 1];
    if (current.type === 'br' && previous && previous.type === 'br') {
      return acc;
    }
    acc.push(current);
    return acc;
  }, [] as React.ReactNode[]);


  return <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none">{finalElements}</div>;
}
