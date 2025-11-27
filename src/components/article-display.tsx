import {
  Download,
  Library,
  Newspaper,
  RotateCcw,
  Tags,
} from "lucide-react";

import { downloadFile } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MarkdownRenderer } from "@/components/markdown-renderer";
import { ArticleIndex } from "./article-index";

export type ArticleData = {
  title: string;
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

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <div className="lg:col-span-3 space-y-6">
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
        <div className="lg:col-span-1 sticky top-20">
          <ArticleIndex content={data.outline} />
        </div>
      </div>
    </div>
  );
}
