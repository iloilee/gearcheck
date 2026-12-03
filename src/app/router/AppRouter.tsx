import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '../../components/navigation/Layout';
import { HomePage } from '../../pages/HomePage';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { ModulePlaceholderPage } from '../../pages/ModulePlaceholderPage';
import { DisplayHubPage } from '../../modules/display/DisplayHubPage';
import { DisplayTestPage } from '../../modules/display/DisplayTestPage';
import { DISPLAY_TEST_CATALOG } from '../../modules/display/utils/displayMetrics';
import { KeyboardHubPage } from '../../modules/keyboard/KeyboardHubPage';
import { KeyboardTestPage } from '../../modules/keyboard/KeyboardTestPage';
import { KEYBOARD_TEST_CATALOG } from '../../modules/keyboard/utils/keyboardMetrics';

const MOUSE_ROUTES = [
  'button-test',
  'double-click',
  'click-rate',
  'scroll-test',
  'scroll-jump',
  'movement',
  'drag-test',
  'polling-rate',
  'dpi-test',
];

export function AppRouter() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />

          <Route path="/display" element={<DisplayHubPage />} />
          {DISPLAY_TEST_CATALOG.map((item) => (
            <Route
              key={item.slug}
              path={`/display/${item.slug}`}
              element={<DisplayTestPage slug={item.slug} />}
            />
          ))}

          <Route path="/keyboard" element={<KeyboardHubPage />} />
          {KEYBOARD_TEST_CATALOG.map((item) => (
            <Route
              key={item.slug}
              path={`/keyboard/${item.slug}`}
              element={<KeyboardTestPage slug={item.slug} />}
            />
          ))}

          <Route path="/mouse" element={<ModulePlaceholderPage title="Mouse Test" path="/mouse" />} />
          {MOUSE_ROUTES.map((slug) => (
            <Route
              key={slug}
              path={`/mouse/${slug}`}
              element={<ModulePlaceholderPage title={`Mouse: ${slug}`} path={`/mouse/${slug}`} />}
            />
          ))}

          <Route path="/full-test" element={<ModulePlaceholderPage title="Full Gear Check" path="/full-test" />} />
          <Route path="/about" element={<ModulePlaceholderPage title="About" path="/about" />} />
          <Route path="/guide" element={<ModulePlaceholderPage title="Guide" path="/guide" />} />
          <Route path="/privacy" element={<ModulePlaceholderPage title="Privacy" path="/privacy" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
