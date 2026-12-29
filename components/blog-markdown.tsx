import type { ReactNode } from "react";
import { parseMarkdown, type MdInline } from "@/lib/markdown";
import { optimizedSrc, optimizedSrcSet } from "@/lib/optimized-image";

function Inline({ nodes }: { nodes: MdInline[] }): ReactNode {
  return nodes.map((node, index) => {
    if (node.type === "text") return <span key={index}>{node.value}</span>;
    if (node.type === "strong") {
      return (
        <strong key={index} className="font-semibold">
          <Inline nodes={node.children} />
        </strong>
      );
    }
    if (node.type === "em") {
      return (
        <em key={index} className="italic">
          <Inline nodes={node.children} />
        </em>
      );
    }
    if (node.type === "link") {
      const external = /^https?:\/\//.test(node.href);
      return (
        <a
          key={index}
          href={node.href}
          className="underline underline-offset-4 decoration-foreground/30 hover:decoration-foreground"
          {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          <Inline nodes={node.children} />
        </a>
      );
    }
    return (
      <img
        key={index}
        src={optimizedSrc(node.src, 1080)}
        srcSet={optimizedSrcSet(node.src)}
        alt={node.alt}
        loading="lazy"
        className="my-4 w-full rounded-2xl"
      />
    );
  });
}

export default function BlogMarkdown({ source }: { source: string }) {
  const blocks = parseMarkdown(source);
  return (
    <div className="blog-prose space-y-6 text-[17px] leading-[1.75] text-foreground/90">
      {blocks.map((block, index) => {
        if (block.type === "heading" && block.level === 2) {
          return (
            <h2 key={index} className="font-serif text-3xl md:text-4xl leading-tight pt-4 text-foreground">
              <Inline nodes={block.children} />
            </h2>
          );
        }
        if (block.type === "heading") {
          return (
            <h3 key={index} className="font-serif text-2xl leading-tight pt-2 text-foreground">
              <Inline nodes={block.children} />
            </h3>
          );
        }
        if (block.type === "blockquote") {
          return (
            <blockquote key={index} className="border-l-2 border-foreground/20 pl-5 italic text-foreground/75">
              <Inline nodes={block.children} />
            </blockquote>
          );
        }
        if (block.type === "list") {
          const List = block.ordered ? "ol" : "ul";
          return (
            <List key={index} className={`${block.ordered ? "list-decimal" : "list-disc"} pl-6 space-y-2`}>
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <Inline nodes={item} />
                </li>
              ))}
            </List>
          );
        }
        if (block.type === "image") {
          return (
            <figure key={index} className="overflow-hidden rounded-2xl bg-muted">
              <img
                src={optimizedSrc(block.src, 1080)}
                srcSet={optimizedSrcSet(block.src)}
                sizes="(min-width: 768px) 720px, 100vw"
                alt={block.alt}
                loading="lazy"
                className="w-full h-auto"
              />
            </figure>
          );
        }
        return (
          <p key={index}>
            <Inline nodes={block.children} />
          </p>
        );
      })}
    </div>
  );
}
