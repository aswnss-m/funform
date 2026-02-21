import { siteConfig } from "@/config/site";

export function Footer() {
  return (
    <footer className="border-t-2 border-foreground bg-background py-10">
      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center justify-between gap-8 md:flex-row uppercase tracking-widest text-xs font-bold">
          <p className="text-center md:text-left">
            Built by{" "}
            <a
              href={siteConfig.links.github}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4 decoration-2 hover:bg-foreground hover:text-background px-1"
            >
              {siteConfig.author}
            </a>
            . Code on{" "}
            <a
              href={siteConfig.links.github}
              target="_blank"
              rel="noreferrer"
              className="underline underline-offset-4 decoration-2 hover:bg-foreground hover:text-background px-1"
            >
              GitHub
            </a>
            .
          </p>
          <div className="flex items-center gap-6">
            <span>
              &copy; {new Date().getFullYear()} {siteConfig.name}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
