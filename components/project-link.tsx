import Link from "next/link";
import { ArrowUpRightIcon } from "@heroicons/react/24/outline";

/** A project's link: another site opens in a new tab with the arrow, a page
 *  on this site ("/projects/homelab") opens in place without it. */
export default function ProjectLink({
  href,
  iconClassName = "h-3.5 w-3.5",
  children,
  ...props
}: React.ComponentProps<"a"> & { href: string; iconClassName?: string }) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} {...props}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
      {children}
      <ArrowUpRightIcon className={iconClassName} strokeWidth={2.5} aria-hidden="true" />
    </a>
  );
}
