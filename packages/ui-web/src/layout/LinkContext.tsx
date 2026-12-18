import {
  createContext,
  forwardRef,
  useContext,
  type AnchorHTMLAttributes,
  type ComponentType,
  type ReactNode,
} from 'react';

export type LinkComponentProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: string;
  children?: ReactNode;
};

/**
 * ui-web is router-agnostic: the app injects its router's link (React Router)
 * once, and every component that navigates (nav, breadcrumbs, cards) uses it.
 */
const DefaultLink = forwardRef<HTMLAnchorElement, LinkComponentProps>(
  function DefaultLink(props, ref) {
    return <a ref={ref} {...props} />;
  },
);

const LinkContext = createContext<ComponentType<LinkComponentProps>>(DefaultLink);

export const LinkProvider = LinkContext.Provider;

export function useLinkComponent() {
  return useContext(LinkContext);
}
