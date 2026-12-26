/** Icon of the organ a calculator covers. Sources and licence: public/organs/SOURCE.md. */
export default function OrganIcon({ slug, className }: { slug: string; className: string }) {
  // A mask rather than an image, so that the icon takes the brand colour of the current theme.
  const mask = `url(/organs/${slug}.svg) center / contain no-repeat`;
  return <span aria-hidden className={`block bg-primary ${className}`} style={{ mask, WebkitMask: mask }} />;
}
