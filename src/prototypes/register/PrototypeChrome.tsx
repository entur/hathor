import type { ReactNode } from 'react';
import type { Decorator } from '@storybook/react-vite';
import { Box, Container, Toolbar } from '@mui/material';
import { MemoryRouter, Outlet, Route, Routes } from 'react-router-dom';
import i18n from '../../i18n';
import '../../index.css'; // main.tsx's global styles: the nav-rail gutter
import Header, { MAIN_CONTENT_ID } from '../../components/header/Header.tsx';
import Menu, { PAGE_GUTTER_VAR } from '../../components/Menu.tsx';
import { withAuth } from '../../auth/mockAuth.tsx';
import { withOrganisations } from '../../contexts/mockOrganisations.tsx';
import { CustomizationProvider } from '../../contexts/CustomizationContext.tsx';
import { EditingProvider } from '../../contexts/EditingContext.tsx';
import { NavRailProvider, NAV_DESKTOP_PX, RAIL_W } from '../../contexts/NavRailContext.tsx';
import { SessionProvider } from '../../contexts/SessionContext.tsx';
import { P } from '../../components/register/registerStyle.ts';

interface ChromeProps {
  children: ReactNode;
  /** `false` leaves the side navigation out, for the sketch's full width. */
  sideNav: boolean;
  /** The sketch's page padding (32 top, 48 sides, 64 bottom) instead of the product's 24. */
  sketchPadding: boolean;
  /** The address's query, e.g. `?view=fleets`: the story opens there. */
  search: string;
}

/**
 * The page frame: `PageShell`'s gutters, but no fixed height. The product's shell is as tall
 * as the screen and its list scrolls inside itself (#278); the register lets the browser
 * scroll the whole page instead, so nothing scrolls on its own and the details panel can
 * stay put beside it.
 */
function PageFrame() {
  return (
    <Container
      maxWidth={false}
      // PageShell's gutters, as its variable too: a form page reaches out over them.
      sx={{ [PAGE_GUTTER_VAR]: { xs: '16px', sm: '24px' }, px: `var(${PAGE_GUTTER_VAR})`, py: 3 }}
    >
      <Outlet />
    </Container>
  );
}

/**
 * The app's chrome as `App.tsx` draws it — header, side navigation, a page frame — around
 * one page, without App's routes, so a prototype page needs no route in the product.
 */
function PrototypeChrome({ children, sideNav, sketchPadding, search }: ChromeProps) {
  return (
    <MemoryRouter initialEntries={[`/register${search}`]}>
      <SessionProvider>
        <CustomizationProvider>
          <NavRailProvider>
            <EditingProvider>
              <Header />
              {sideNav && <Menu />}
              <Toolbar sx={{ minHeight: { xs: '64px' } }} />
              <Box
                className="app-root"
                sx={{
                  '--nav-rail-width': '0px',
                  [`@media (min-width: ${NAV_DESKTOP_PX}px)`]: {
                    '--nav-rail-width': sideNav ? RAIL_W : '0px',
                  },
                }}
              >
                <Box
                  component="main"
                  id={MAIN_CONTENT_ID}
                  tabIndex={-1}
                  className="app-content"
                  // The sketch's tinted page ground (farge/side); the product's is white.
                  sx={{
                    bgcolor: P.page,
                    minHeight: 'calc(100vh - 64px)',
                    // The page's inline padding, as a variable the page reads to centre itself on
                    // the screen (MUI Container's own: 16 / 24 px, or the sketch's 48).
                    '--page-inline-pad': { xs: '16px', sm: sketchPadding ? '48px' : '24px' },
                    ...(sketchPadding && {
                      // The sketch's gutter, as padding and as PageShell's variable, so the two agree.
                      '& .MuiContainer-root': {
                        pt: '32px',
                        pb: '64px',
                        [PAGE_GUTTER_VAR]: { sm: '48px' },
                        px: `var(${PAGE_GUTTER_VAR})`,
                      },
                    }),
                  }}
                >
                  <Routes>
                    <Route element={<PageFrame />}>
                      <Route path="register/*" element={children} />
                    </Route>
                  </Routes>
                </Box>
              </Box>
            </EditingProvider>
          </NavRailProvider>
        </CustomizationProvider>
      </SessionProvider>
    </MemoryRouter>
  );
}

/** Story decorators: the chrome (read from the story's `sideNav` / `sketchPadding`
 *  parameters), a signed-in user and an organisation. */
export const PROTOTYPE_DECORATORS: Decorator[] = [
  (Story, { parameters }) => (
    <PrototypeChrome
      sideNav={parameters.sideNav !== false}
      sketchPadding={parameters.sketchPadding === true}
      search={typeof parameters.search === 'string' ? parameters.search : ''}
    >
      <Story />
    </PrototypeChrome>
  ),
  withOrganisations(),
  withAuth(),
];

/** The sketch is Norwegian: the collection's own labels follow, then switch back. */
export const inNorwegian = () => {
  const before = i18n.language;
  void i18n.changeLanguage('nb');
  return () => void i18n.changeLanguage(before);
};
