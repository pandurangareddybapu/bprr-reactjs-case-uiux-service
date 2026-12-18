import type { LinkComponentProps } from '@cm/ui-web';
import { forwardRef } from 'react';
import { Link } from 'react-router';

/** Adapts React Router's Link to ui-web's router-agnostic `href` contract. */
export const RouterLink = forwardRef<HTMLAnchorElement, LinkComponentProps>(function RouterLink(
  { href, ...rest },
  ref,
) {
  return /^https?:/.test(href) ? (
    <a ref={ref} href={href} {...rest} />
  ) : (
    <Link ref={ref} to={href} {...rest} />
  );
});
