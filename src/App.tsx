import type { ReactNode } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LoadingPage from './components/common/LoadingPage.tsx';
import Header from './components/header/Header.tsx';
import Menu from './components/Menu.tsx';
import Home from './pages/Home';
import { CssBaseline, Toolbar, Box, ThemeProvider } from '@mui/material';
import { useCustomization } from './contexts/CustomizationContext.tsx';
import { useAppTheme } from './hooks/useAppTheme';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { EditingProvider } from './contexts/EditingContext.tsx';
import { NavRailProvider, RAIL_W, NAV_DESKTOP_PX } from './contexts/NavRailContext.tsx';
import SessionExpiredDialog from './components/dialogs/SessionExpiredDialog.tsx';
import PageShell from './pages/shell/PageShell.tsx';
import VehicleTypeCollectionPage from './data/vehicle-types/components/VehicleTypeCollectionPage.tsx';
import VehicleTypeDetailsPage from './data/vehicle-types/components/VehicleTypeDetailsPage.tsx';
import VehicleCollectionPage from './data/vehicles/components/VehicleCollectionPage.tsx';
import VehicleDetailsPage from './data/vehicles/components/VehicleDetailsPage.tsx';
import DeckPlanCollectionPage from './data/deck-plans/components/DeckPlanCollectionPage.tsx';
import VehicleRegisterPage from './data/vehicles/components/register/VehicleRegisterPage.tsx';
import DeckPlanDetailsPage from './data/deck-plans/components/DeckPlanDetailsPage.tsx';
import TransportModeSprite from './components/icons/TransportModeSprite.tsx';
import MenuIconSprite from './components/icons/MenuIconSprite.tsx';
import { useIsFeatureOn } from './config/featureFlags.ts';
import { MAIN_CONTENT_ID } from './components/header/Header.tsx';
import './theme/transportModeTokens.css';

function AppShell({ children }: { children: ReactNode }) {
  // Below the desktop breakpoint Menu is a temporary Drawer (overlay): no rail gutter.
  return (
    <Box
      className="app-root"
      sx={{
        '--nav-rail-width': '0px',
        [`@media (min-width: ${NAV_DESKTOP_PX}px)`]: { '--nav-rail-width': RAIL_W },
      }}
    >
      {children}
    </Box>
  );
}

export default function App() {
  const { t } = useTranslation();
  const { themePath, setThemePath } = useCustomization();

  const theme = useAppTheme(themePath, setThemePath);
  const isFeatureOn = useIsFeatureOn();
  const register = (page: ReactNode) =>
    isFeatureOn('Register') ? page : <Navigate to="/" replace />;
  const deckPlans = (page: ReactNode) =>
    isFeatureOn('DeckPlans') ? page : <Navigate to="/" replace />;

  // No theme yet, so no brand colour: a neutral loader until the theme JSON lands (abzu holds its tree too)
  if (!theme) return <LoadingPage text={t('app.loading')} color="text.secondary" />;

  return (
    <ThemeProvider theme={theme}>
      <NavRailProvider>
        <EditingProvider>
          <CssBaseline />
          <Header />
          <Menu />
          <Toolbar
            sx={{
              minHeight: { xs: '64px' },
            }}
          />
          <AppShell>
            <Box component="main" id={MAIN_CONTENT_ID} tabIndex={-1} className="app-content">
              <TransportModeSprite />
              <MenuIconSprite />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route element={<ProtectedRoute element={<PageShell />} />}>
                  <Route
                    path="vehicle-types"
                    element={<VehicleTypeCollectionPage key="PHYSICAL" kind="PHYSICAL" />}
                  />
                  <Route
                    path="vehicle-types/:id"
                    element={<VehicleTypeDetailsPage kind="PHYSICAL" />}
                  />
                  <Route
                    path="contractual-vehicle-types"
                    element={<VehicleTypeCollectionPage key="CONTRACTUAL" kind="CONTRACTUAL" />}
                  />
                  <Route
                    path="contractual-vehicle-types/:id"
                    element={<VehicleTypeDetailsPage kind="CONTRACTUAL" />}
                  />
                  <Route path="vehicles" element={<VehicleCollectionPage />} />
                  <Route path="vehicles/:id" element={<VehicleDetailsPage />} />
                  <Route path="register" element={register(<VehicleRegisterPage />)} />
                  <Route path="deck-plans" element={deckPlans(<DeckPlanCollectionPage />)} />
                  <Route path="deck-plans/:id" element={deckPlans(<DeckPlanDetailsPage />)} />
                </Route>
              </Routes>
            </Box>
          </AppShell>
          <SessionExpiredDialog />
        </EditingProvider>
      </NavRailProvider>
    </ThemeProvider>
  );
}
