import { getTheme, type ColorMode, type Theme } from '@cm/design-tokens';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { PaperProvider } from 'react-native-paper';
import { NativeIcon } from './icons';
import { createPaperTheme } from './paperTheme';

const TokenContext = createContext<Theme>(getTheme('light'));

/** Provides the Paper theme and raw tokens (for tone colours) to native components. */
export function CmNativeThemeProvider({
  mode,
  children,
}: {
  mode: ColorMode;
  children: ReactNode;
}) {
  const paper = useMemo(() => createPaperTheme(mode), [mode]);
  return (
    <TokenContext.Provider value={getTheme(mode)}>
      <PaperProvider
        theme={paper}
        settings={{
          icon: ({ name, size, color }) => (
            <NativeIcon name={String(name)} size={size} color={color} />
          ),
        }}
      >
        {children}
      </PaperProvider>
    </TokenContext.Provider>
  );
}

export function useTokens(): Theme {
  return useContext(TokenContext);
}
