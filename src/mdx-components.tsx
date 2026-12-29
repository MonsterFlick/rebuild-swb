import type { MDXComponents } from 'mdx/types';
import {
  Callout,
  CodeBlock,
  InteractiveTabs,
  ProductCard,
  Step,
  Steps,
  ToolEmbed,
} from '@/components/mdx/MdxComponents';
import {
  AccountingCostCompare,
  AutomationRoiCalculator,
  BlogFaq,
  OpenSourceSavingsCalc,
  StudioBlogCta,
} from '@/components/mdx/BlogInteractives';

export function useMDXComponents(components: MDXComponents): MDXComponents {
  return {
    ...components,
    Callout,
    CodeBlock,
    InteractiveTabs,
    Steps,
    Step,
    ToolEmbed,
    ProductCard,
    AutomationRoiCalculator,
    AccountingCostCompare,
    OpenSourceSavingsCalc,
    StudioBlogCta,
    BlogFaq,
    figure: ({ children, ...props }) => {
      if ('data-rehype-pretty-code-figure' in props) {
        return <CodeBlock>{children}</CodeBlock>;
      }
      return <figure {...props}>{children}</figure>;
    },
    blockquote: ({ children, ...props }) => (
      <blockquote
        className="my-7 border-l-2 border-brand pl-5 font-serif text-2xl leading-[1.32] font-normal text-brand-deep italic"
        {...props}
      >
        {children}
      </blockquote>
    ),
    code: ({ children, className, ...props }) => {
      // Inline code chip (code inside pre/figure keeps Shiki styling)
      if (!className && typeof children === 'string' && !children.includes('\n')) {
        return (
          <code
            data-cursor="native"
            className="rounded-[6px] border border-hairline bg-lilac px-1.5 py-0.5 font-mono text-[0.85em] font-medium text-brand-deep before:content-none after:content-none"
            {...props}
          >
            {children}
          </code>
        );
      }
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    },
  };
}
