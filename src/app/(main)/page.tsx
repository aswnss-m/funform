import Link from "next/link";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center uppercase tracking-widest">
      <main className="max-w-3xl w-full space-y-12">
        <header className="space-y-6">
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter">
            {siteConfig.name}
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed font-bold">
            {siteConfig.description}
          </p>
        </header>

        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
          <Link href="/register">
            <Button size="lg" className="px-12 h-16 text-xl border-4 font-black">
              Get Started
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button size="lg" variant="outline" className="px-12 h-16 text-xl border-4 font-black">
              Dashboard
            </Button>
          </Link>
        </div>

        <div className="pt-24 grid grid-cols-1 md:grid-cols-3 gap-12 text-left border-t-4 border-foreground">
          <div className="space-y-4">
            <h3 className="font-black text-2xl tracking-tight underline decoration-4 underline-offset-8">01. Interactive</h3>
            <p className="text-xs font-bold leading-relaxed text-muted-foreground">
              Forms that respond to you. Not a static grid of inputs, but a living conversation.
            </p>
          </div>
          <div className="space-y-4">
            <h3 className="font-black text-2xl tracking-tight underline decoration-4 underline-offset-8">02. AI-Powered</h3>
            <p className="text-xs font-bold leading-relaxed text-muted-foreground">
              LLM-curated questions that adapt to the user, making every form feel personal.
            </p>
          </div>
          <div className="space-y-4">
            <h3 className="font-black text-2xl tracking-tight underline decoration-4 underline-offset-8">03. Voice Native</h3>
            <p className="text-xs font-bold leading-relaxed text-muted-foreground">
              Talk to your forms. Built-in voice recognition for hands-free data collection.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
