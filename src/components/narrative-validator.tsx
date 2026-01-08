'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { runAnalysis } from '@/app/actions';
import type { AnalysisState, AnalysisResult, ClaimAnalysis } from '@/lib/types';
import { useToast } from "@/hooks/use-toast";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";
import { Scale, FileText, Loader2, Download, ThumbsUp, ThumbsDown, AlertTriangle, HelpCircle } from 'lucide-react';

const initialState: AnalysisState = {
  result: null,
  error: null,
};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="w-full sm:w-auto">
      {pending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
      {pending ? 'Analyzing...' : 'Start Analysis'}
    </Button>
  );
}

const Logo = () => (
  <div className="flex items-center gap-3">
    <div className="bg-primary text-primary-foreground p-3 rounded-lg">
      <Scale className="h-8 w-8" />
    </div>
    <div>
      <h1 className="text-3xl font-bold font-headline text-gray-800 dark:text-gray-100">
        Narrative Validator
      </h1>
      <p className="text-muted-foreground">
        AI-Powered Long Narrative Consistency Reasoning
      </p>
    </div>
  </div>
);

const ResultsDisplay = ({ result }: { result: AnalysisResult }) => {
    const handleDownload = () => {
    const header = 'story_id,prediction,rationale\n';
    const escapedRationale = `"${result.overallRationale.replace(/"/g, '""')}"`;
    const row = `"${result.storyId}","${result.prediction}",${escapedRationale}\n`;
    
    const csvContent = header + row;
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${result.storyId}_results.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Card className="w-full mt-8 animate-in fade-in duration-500">
      <CardHeader>
        <div className="flex flex-wrap justify-between items-start gap-4">
          <div>
            <CardTitle className="font-headline text-2xl">Analysis Complete</CardTitle>
            <CardDescription>
              Story ID: <span className="font-medium font-code text-foreground">{result.storyId}</span>
            </CardDescription>
          </div>
          <div className="flex items-center gap-4">
             <Badge variant={result.prediction === 1 ? 'default' : 'destructive'} className="text-lg py-2 px-4 bg-opacity-20">
              {result.prediction === 1 ? 'Consistent' : 'Inconsistent'}
            </Badge>
            <Button onClick={handleDownload} variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Download CSV
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
         <Tabs defaultValue="rationale" className="w-full">
            <TabsList>
                <TabsTrigger value="rationale">Evidence Rationale</TabsTrigger>
                <TabsTrigger value="claims">Claim-by-Claim Analysis</TabsTrigger>
            </TabsList>
            <TabsContent value="rationale" className="mt-4">
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Overall Rationale</CardTitle>
                    </CardHeader>
                    <CardContent className="prose dark:prose-invert max-w-none text-sm whitespace-pre-wrap">
                        <p>{result.overallRationale}</p>
                    </CardContent>
                </Card>
            </TabsContent>
            <TabsContent value="claims">
                <Accordion type="single" collapsible className="w-full">
                    {result.claimAnalyses.map((analysis, index) => (
                        <ClaimAnalysisItem key={index} analysis={analysis} />
                    ))}
                </Accordion>
            </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

const ClaimAnalysisItem = ({ analysis }: { analysis: ClaimAnalysis }) => (
    <AccordionItem value={`item-${analysis.claim.text.slice(0,10)}`}>
        <AccordionTrigger>
            <div className="flex flex-col md:flex-row md:items-center justify-between w-full pr-4 text-left">
                <span className="font-medium flex-1 mb-2 md:mb-0 md:mr-4">{`[${analysis.claim.type}] ${analysis.claim.text}`}</span>
                <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="secondary">Score: {analysis.compatibilityScore.toFixed(2)}</Badge>
                    {analysis.supportDetected && <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 hover:bg-green-100"><ThumbsUp className="h-3 w-3 mr-1"/>Support</Badge>}
                    {analysis.contradictionDetected && <Badge variant="destructive"><ThumbsDown className="h-3 w-3 mr-1"/>Contradiction</Badge>}
                    {analysis.implausibilityDetected && <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 hover:bg-yellow-100"><AlertTriangle className="h-3 w-3 mr-1"/>Implausibility</Badge>}
                </div>
            </div>
        </AccordionTrigger>
        <AccordionContent>
            <div className="space-y-4">
                <div>
                    <h4 className="font-semibold mb-1">AI Rationale</h4>
                    <p className="text-sm text-muted-foreground">{analysis.rationale}</p>
                </div>
                <div>
                    <h4 className="font-semibold mb-2">Relevant Passages (Simulated)</h4>
                    <div className="space-y-2">
                        {analysis.relevantPassages.map((passage, i) => (
                            <blockquote key={i} className="border-l-4 border-accent pl-4 py-2 bg-accent/10 text-sm italic">
                                {passage}
                            </blockquote>
                        ))}
                    </div>
                </div>
            </div>
        </AccordionContent>
    </AccordionItem>
);


export default function NarrativeValidator() {
  const [state, formAction] = useFormState(runAnalysis, initialState);
  const { toast } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [fileNames, setFileNames] = useState({ novel: '', backstory: '' });

  useEffect(() => {
    if (state.error) {
      toast({
        variant: "destructive",
        title: "Analysis Error",
        description: state.error,
      });
    }
  }, [state, toast]);
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, files } = e.target;
    if (files && files.length > 0) {
      setFileNames(prev => ({ ...prev, [name]: files[0].name }));
    }
  };

  const handleReset = () => {
    formRef.current?.reset();
    setFileNames({ novel: '', backstory: '' });
    // A bit of a hack to reset useFormState
    window.location.reload();
  };

  if (state.result) {
    return (
        <div className="w-full max-w-5xl mx-auto">
            <Logo />
            <ResultsDisplay result={state.result} />
            <div className="text-center mt-6">
                <Button onClick={handleReset} variant="link">Start a new analysis</Button>
            </div>
        </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto">
      <Logo />
      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Submit Your Narrative</CardTitle>
          <CardDescription>
            Upload a novel and a character's backstory in <span className="font-code">.txt</span> format to check for consistency.
          </CardDescription>
        </CardHeader>
        <form ref={formRef} action={formAction}>
          <CardContent className="space-y-6">
            <div className="grid sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label htmlFor="novel" className="text-base">Novel Text File</Label>
                <div className="flex items-center gap-2 p-2 border rounded-md bg-slate-50 dark:bg-slate-900">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <Input id="novel" name="novel" type="file" accept=".txt" required className="border-none shadow-none p-0 h-auto file:mr-2 file:font-bold file:text-primary file:cursor-pointer" onChange={handleFileChange} />
                </div>
                 {fileNames.novel && <p className="text-sm text-muted-foreground">Selected: <span className="font-medium font-code text-foreground">{fileNames.novel}</span></p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="backstory" className="text-base">Backstory Text File</Label>
                <div className="flex items-center gap-2 p-2 border rounded-md bg-slate-50 dark:bg-slate-900">
                  <FileText className="h-5 w-5 text-muted-foreground" />
                  <Input id="backstory" name="backstory" type="file" accept=".txt" required className="border-none shadow-none p-0 h-auto file:mr-2 file:font-bold file:text-primary file:cursor-pointer" onChange={handleFileChange}/>
                </div>
                {fileNames.backstory && <p className="text-sm text-muted-foreground">Selected: <span className="font-medium font-code text-foreground">{fileNames.backstory}</span></p>}
              </div>
            </div>
          </CardContent>
          <CardFooter className="flex justify-end">
            <SubmitButton />
          </CardFooter>
        </form>
      </Card>
      <p className="text-xs text-center text-muted-foreground mt-4">
        Hackathon Project | Kharagpur Data Science Hackathon 2026
      </p>
    </div>
  );
}
