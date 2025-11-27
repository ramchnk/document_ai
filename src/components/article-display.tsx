import {
  BookText,
  Download,
  Heading1,
  Library,
  Newspaper,
  RotateCcw,
  Tags,
  Users,
} from "lucide-react";

import { downloadFile } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { Separator } from "./ui/separator";

export type ArticleData = {
  title: string;
  authors: string;
  abstract: string | null;
  keywords: string[];
  outline: string;
  references: string | null;
};

type ArticleDisplayProps = {
  data: ArticleData;
  onReset: () => void;
};

const SectionCard: React.FC<{
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, icon, children, className }) => (
  <Card className={className}>
    <CardHeader>
      <CardTitle className="flex items-center gap-2 font-headline text-xl">
        {icon}
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent className="text-sm">{children}</CardContent>
  </Card>
);

export function ArticleDisplay({ data, onReset }: ArticleDisplayProps) {
  const handleDownload = () => {
    let markdownContent = `# ${data.title}\n\n`;
    markdownContent += `**Authors:** ${data.authors}\n\n`;
    if (data.abstract) {
      markdownContent += `## Abstract\n\n${data.abstract}\n\n`;
    }
    if (data.keywords.length > 0) {
      markdownContent += `**Keywords:** ${data.keywords.join(", ")}\n\n`;
    }
    markdownContent += "---\n\n";
    markdownContent += `${data.outline}\n\n`;
    if (data.references) {
      markdownContent += `## References\n\n${data.references}\n\n`;
    }

    downloadFile(markdownContent, `${data.title.replace(/\s/g, "_")}.md`, "text/markdown");
  };

  return (
    <div className="space-y-6 animate-in fade-in-50">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 rounded-lg border bg-card text-card-foreground p-4 shadow-sm">
        <div className="flex-1">
          <h2 className="font-headline text-2xl font-bold tracking-tight">
            {data.title}
          </h2>
          <p className="text-muted-foreground">{data.authors}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={onReset}>
            <RotateCcw /> New Article
          </Button>
          <Button onClick={handleDownload} variant="accent">
            <Download /> Download
          </Button>
        </div>
      </div>

      <div className="grid gap-6">
        {data.abstract && (
          <SectionCard title="Abstract" icon={<BookText />}>
            <p className="leading-relaxed">{data.abstract}</p>
          </SectionCard>
        )}
        {data.keywords.length > 0 && (
          <SectionCard title="Keywords" icon={<Tags />}>
            <div className="flex flex-wrap gap-2">
              {data.keywords.map((keyword, index) => (
                <Badge key={index} variant="secondary">
                  {keyword}
                </Badge>
              ))}
            </div>
          </SectionCard>
        )}
        <SectionCard title="Content" icon={<Newspaper />} className="overflow-hidden">
          <MarkdownRenderer content={data.outline} />
        </SectionCard>
        {data.references && (
          <SectionCard title="References" icon={<Library />}>
            <MarkdownRenderer content={data.references} />
          </SectionCard>
        )}
      </div>
    </div>
  );
}
