"use client";

import { useState } from "react";
import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { generateArticleAction } from "@/app/actions";
import { useToast } from "@/hooks/use-toast";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { LoaderCircle, Wand2 } from "lucide-react";
import { Logo } from "@/components/icons";
import { ArticleDisplay, type ArticleData } from "@/components/article-display";
import { ArticleSkeleton } from "@/components/article-skeleton";
import { ArticleOutlineAccordion } from "@/components/article-outline-accordion";

const FormSchema = z.object({
  documentText: z
    .string()
    .min(100, { message: "Document text must be at least 100 characters." })
    .max(50000, {
      message: "Document text must not exceed 50,000 characters.",
    }),
});

type FormValues = z.infer<typeof FormSchema>;

const extractSection = (text: string, heading: string): string | null => {
  const lines = text.split('\n');
  const headingIndex = lines.findIndex(line => line.trim().toLowerCase().startsWith(heading.toLowerCase()));
  if (headingIndex === -1) return null;

  let contentLines: string[] = [];
  for (let i = headingIndex + 1; i < lines.length; i++) {
    const line = lines[i];
    // Stop if we hit another common section header
    if (/^(abstract|introduction|references|conclusion|\d+\.\s)/i.test(line.trim()) && line.trim().toLowerCase() !== heading.toLowerCase()) {
        if (contentLines.length > 0) break;
    }
    if(line.trim() === '' && contentLines.length > 0 && !contentLines[contentLines.length-1].endsWith('-')) {
        break;
    }
    if (line.trim() !== '') {
        contentLines.push(line);
    }
  }
  return contentLines.length > 0 ? contentLines.join('\n') : null;
};


export default function Home() {
  const [articleData, setArticleData] = useState<ArticleData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      documentText: "",
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setArticleData(null);
    try {
      const result = await generateArticleAction(data.documentText);
      if (result.error) {
        throw new Error(result.error);
      }
      
      setArticleData({
        title: result.title || "Untitled Article",
        keywords: result.keywords || [],
        outline: result.outline || "",
        references: extractSection(data.documentText, 'references'),
      });
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Error Generating Article",
        description:
          error instanceof Error ? error.message : "An unknown error occurred.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setArticleData(null);
    form.reset();
  };

  return (
    <div className="flex min-h-screen w-full flex-col">
      <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
        <div className="flex items-center gap-2">
          <Logo className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-semibold font-headline">
            Article Architect AI
          </h1>
        </div>
      </header>
      <main className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-8 p-4 md:p-8 items-start">
        <div className="md:col-span-1 flex flex-col gap-6">
          <Card className="w-full animate-in fade-in-50 sticky top-20">
            <CardHeader>
              <CardTitle className="font-headline text-2xl">
                Generate Your Article
              </CardTitle>
              <CardDescription>
                Paste your plain text content below and let our AI structure
                it for you.
              </CardDescription>
            </CardHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)}>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="documentText"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="sr-only">
                          Document Text
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Paste your document text here..."
                            className="min-h-[400px] resize-y"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
                <CardFooter>
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full sm:w-auto"
                  >
                    {isLoading ? (
                      <LoaderCircle className="animate-spin" />
                    ) : (
                      <Wand2 />
                    )}
                    Generate Article
                  </Button>
                </CardFooter>
              </form>
            </Form>
          </Card>
          
          {articleData && (
            <ArticleOutlineAccordion content={articleData.outline} />
          )}

        </div>
        
        <div className="w-full md:col-span-2">
          {isLoading && <ArticleSkeleton />}
          {articleData && <ArticleDisplay data={articleData} onReset={handleReset} />}
          {!isLoading && !articleData && (
             <Card className="w-full h-[400px] flex items-center justify-center bg-muted/20 border-dashed">
                <div className="text-center text-muted-foreground">
                    <Wand2 className="mx-auto h-12 w-12" />
                    <p className="mt-4">Your generated article will appear here.</p>
                </div>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
