"use client";

import { useState, useEffect, useRef } from "react";
import { Mic, MicOff, Send, ArrowRight, CheckCircle2, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { submitForm } from "@/app/actions/form";
import { cn } from "@/lib/utils";

interface InteractiveFormProps {
  form: any;
}

export function InteractiveForm({ form }: InteractiveFormProps) {
  const [currentFieldIndex, setCurrentFieldIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentValue, setCurrentValue] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [aiQuestion, setAiQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize Web Speech API
    if (typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = false;
      recognitionRef.current.lang = "en-US";

      recognitionRef.current.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setCurrentValue(transcript);
        setIsListening(false);
      };

      recognitionRef.current.onerror = () => {
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        setIsListening(false);
      };
    }
  }, []);

  useEffect(() => {
    if (currentFieldIndex < form.fields.length) {
      generateAiQuestion();
    } else if (currentFieldIndex === form.fields.length && !isComplete) {
      handleFinalSubmission();
    }
  }, [currentFieldIndex]);

  const generateAiQuestion = async () => {
    setIsLoading(true);
    try {
      const currentField = form.fields[currentFieldIndex];
      const response = await fetch("/api/generate-question", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fieldLabel: currentField.label,
          formTitle: form.title,
          previousAnswers: answers,
        }),
      });
      const data = await response.json();
      setAiQuestion(data.question);
    } catch (error) {
      setAiQuestion(form.fields[currentFieldIndex].label);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNext = () => {
    if (!currentValue && form.fields[currentFieldIndex].type !== "optional") return;

    const currentField = form.fields[currentFieldIndex];
    setAnswers((prev) => ({ ...prev, [currentField.id]: currentValue }));
    setCurrentValue("");
    setCurrentFieldIndex((prev) => prev + 1);
  };

  const handleFinalSubmission = async () => {
    setIsSubmitting(true);
    await submitForm(form.id, answers);
    setIsSubmitting(false);
    setIsComplete(true);
  };

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      recognitionRef.current?.start();
    }
  };

  if (isComplete) {
    return (
      <div className="text-center space-y-12 max-w-2xl animate-in fade-in zoom-in duration-700">
        <CheckCircle2 className="w-32 h-32 mx-auto stroke-[3]" />
        <h1 className="text-6xl font-black tracking-tighter uppercase">THANK YOU!</h1>
        <p className="text-2xl font-bold text-muted-foreground uppercase tracking-widest">
          YOUR RESPONSE HAS BEEN COLLECTED SUCCESSFULLY.
        </p>
        <div className="pt-12">
          <Button
            variant="outline"
            size="lg"
            className="border-4 h-16 px-12 text-xl font-black"
            onClick={() => window.location.reload()}
          >
            SUBMIT ANOTHER
          </Button>
        </div>
      </div>
    );
  }

  const currentField = form.fields[currentFieldIndex];

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center min-h-[60vh] text-center space-y-16">
      <div className="space-y-4 w-full">
        <div className="flex justify-center gap-2 mb-8">
          {form.fields.map((_: any, i: number) => (
            <div
              key={i}
              className={cn(
                "h-3 transition-all duration-500",
                i === currentFieldIndex ? "w-16 bg-foreground" : "w-4 bg-muted"
              )}
            />
          ))}
        </div>
        
        {isLoading ? (
          <div className="h-48 flex items-center justify-center">
            <div className="text-4xl font-black animate-pulse uppercase tracking-tighter">GENERATING QUESTION...</div>
          </div>
        ) : (
          <h2 className="text-4xl md:text-6xl font-black tracking-tight leading-[1.1] uppercase animate-in slide-in-from-bottom-8 duration-700">
            {aiQuestion}
          </h2>
        )}
      </div>

      <div className="w-full max-w-2xl space-y-8 animate-in fade-in slide-in-from-bottom-12 delay-300 duration-1000">
        <div className="relative group">
          <Input
            value={currentValue}
            onChange={(e) => setCurrentValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleNext()}
            placeholder="TYPE YOUR ANSWER HERE..."
            className="h-24 text-2xl md:text-3xl border-0 border-b-8 border-foreground rounded-none px-0 focus-visible:ring-0 placeholder:opacity-20 font-black uppercase tracking-tight transition-all focus:border-b-[12px]"
            autoFocus
          />
          <div className="absolute right-0 top-1/2 -translate-y-1/2 flex gap-4">
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-16 w-16 border-4 hover:bg-foreground hover:text-background transition-all",
                isListening && "bg-foreground text-background animate-pulse"
              )}
              onClick={toggleListening}
            >
              {isListening ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
            </Button>
            <Button
              size="icon"
              className="h-16 w-16 border-4 font-black"
              onClick={handleNext}
              disabled={!currentValue && currentField?.type !== "optional"}
            >
              <ArrowRight className="h-8 w-8 stroke-[3]" />
            </Button>
          </div>
        </div>
        <p className="text-sm font-bold text-muted-foreground uppercase tracking-[0.2em]">
          PRESS <span className="underline decoration-2 underline-offset-4 font-black">ENTER</span> TO CONTINUE OR USE <span className="underline decoration-2 underline-offset-4 font-black">VOICE</span>
        </p>
      </div>
      
      <footer className="fixed bottom-12 left-0 right-0 px-12 flex justify-between items-end opacity-20 hover:opacity-100 transition-opacity">
        <div className="text-left">
          <p className="text-xs font-black uppercase tracking-widest">{form.title}</p>
          <p className="text-[10px] font-bold uppercase tracking-widest">POWERED BY FUN FORM AI</p>
        </div>
        <div className="text-right">
          <p className="text-4xl font-black">{(currentFieldIndex + 1).toString().padStart(2, "0")}</p>
          <p className="text-xs font-black uppercase tracking-widest">QUESTION</p>
        </div>
      </footer>
    </div>
  );
}
