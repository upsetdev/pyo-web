import { site } from "~/config/site";

type Author = { tier: string; author: string };

export const isOfficial = (t: Author) => t.tier === "official";

/** Who wrote a template. On cards it's text: the whole card is already a link. */
export function TemplateAuthor({
  template: t,
  link = false,
}: {
  template: Author;
  link?: boolean;
}) {
  const label = isOfficial(t) ? "Pyo" : `@${t.author}`;
  return (
    <span>
      by{" "}
      {link ? (
        <a
          href={isOfficial(t) ? site.github : `https://github.com/${t.author}`}
          // Community links aren't endorsed, so they pass on no ranking.
          rel={isOfficial(t) ? undefined : "ugc nofollow noopener"}
          className="underline-offset-4 hover:text-foreground hover:underline"
        >
          {label}
        </a>
      ) : (
        label
      )}
    </span>
  );
}
