import { site } from "~/config/site";
import { ButtonLink, RouteButton } from "./Button";
import { IsoDiagram } from "./IsoDiagram";

export function Hero() {
  return (
    // On the page's own colour, with nothing behind it.
    <section className="relative isolate overflow-x-clip">
      <div className="mx-auto max-w-6xl px-5 pt-12 sm:pt-24">
        <div className="mx-auto flex max-w-4xl animate-fade-up flex-col items-center text-center">
          <h1
            className="text-[31px] font-semibold leading-[1.22] tracking-[-0.03em] max-[384px]:text-[29px] max-[370px]:text-[27px] max-[340px]:text-[25px] sm:text-[48px] md:text-[60px]"
          >
            Agentic infra <br />
            on hardware you control
          </h1>
          <p className="mt-5 max-w-2xl text-balance text-[16px] leading-relaxed text-muted-foreground max-sm:text-foreground/90 sm:text-[18px]">
            Stop paying premiums for cloud platforms.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <RouteButton to="/" hash="install">Deploy now</RouteButton>
            <ButtonLink href={site.demoUrl} variant="secondary">
              Live demo
            </ButtonLink>
          </div>
        </div>
        <div className="mt-5 pt-11">
          {/* The drawing, straight on the page: no panel behind it. */}
          <div className="animate-fade-up [animation-delay:120ms]">
            <IsoDiagram label="How Pyo fits together: a Git repository, an image or a template goes into Pyo, an AI agent, the CLI or the API works with it, and it runs on your servers" />
          </div>
        </div>
      </div>
    </section>
  );
}
