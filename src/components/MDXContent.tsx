import { compile, run } from "@mdx-js/mdx";
import type { ComponentProps } from "react";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import type { Locale } from "@/app/[lang]/dictionaries";
import { localizeHref } from "@/lib/localizeHref";

interface Props {
  source: string;
  /** Language of the text; internal links without a language get this one. */
  lang: Locale;
}

export async function MDXContent({ source, lang }: Props) {
  const code = String(
    await compile(source, {
      outputFormat: "function-body",
      remarkPlugins: [remarkGfm],
    })
  );
  const { default: Content } = await run(code, {
    ...runtime,
    baseUrl: import.meta.url,
  });
  const components = {
    a: ({ href, ...props }: ComponentProps<"a">) => (
      <a href={href && localizeHref(href, lang)} {...props} />
    ),
  };
  return <Content components={components} />;
}
