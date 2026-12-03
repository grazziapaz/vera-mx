"use client";

import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";
import { routeHref } from "@/lib/nav";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: string;
  children?: ReactNode;
};

/** Plain document navigation. Does not use the Next.js client router, which fetches index.txt on static hosts. */
export function Link({ href, onClick, target, ...rest }: Props) {
  function click(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (target && target !== "_self") return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    window.location.assign(routeHref(href));
  }
  return <a href={routeHref(href)} target={target} onClick={click} {...rest} />;
}

export function go(href: string) {
  window.location.assign(routeHref(href));
}
