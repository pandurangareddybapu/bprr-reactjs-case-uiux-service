import { useT } from '@cm/localization/react';
import { SearchBar } from '@cm/ui-web';
import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import { paths } from '../app/router/paths';

/** Header search: jumps straight to a case number, otherwise opens case search. */
export function GlobalSearch() {
  const t = useT();
  const navigate = useNavigate();
  const go = useCallback(
    (value: string) => {
      const q = value.trim();
      if (!q) return;
      if (/^CM-\d+$/i.test(q)) navigate(paths.case(q.toUpperCase()));
      else navigate(`${paths.cases}?q=${encodeURIComponent(q)}`);
    },
    [navigate],
  );
  return (
    <form role="search" onSubmit={(e) => e.preventDefault()}>
      <SearchBar
        value=""
        onChange={go}
        debounceMs={600}
        placeholder={t('app.globalSearchPlaceholder')}
        label={t('app.search')}
        clearLabel={t('app.clear')}
      />
    </form>
  );
}
