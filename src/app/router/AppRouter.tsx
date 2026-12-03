import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '../../components/navigation/Layout';
import { AboutPage } from '../../pages/AboutPage';
import { FullTestPage } from '../../pages/FullTestPage';
import { GuidePage } from '../../pages/GuidePage';
import { HomePage } from '../../pages/HomePage';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { PrivacyPage } from '../../pages/PrivacyPage';
import { DisplayHubPage } from '../../modules/display/DisplayHubPage';
import { DisplayTestPage } from '../../modules/display/DisplayTestPage';
import { DISPLAY_TEST_CATALOG } from '../../modules/display/utils/displayMetrics';
import { KeyboardHubPage } from '../../modules/keyboard/KeyboardHubPage';
import { KeyboardTestPage } from '../../modules/keyboard/KeyboardTestPage';
import { KEYBOARD_TEST_CATALOG } from '../../modules/keyboard/utils/keyboardMetrics';
import { MouseHubPage } from '../../modules/mouse/MouseHubPage';
import { MouseTestPage } from '../../modules/mouse/MouseTestPage';
import { MOUSE_TEST_CATALOG } from '../../modules/mouse/utils/mouseMetrics';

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

          <Route path="/mouse" element={<MouseHubPage />} />
          {MOUSE_TEST_CATALOG.map((item) => (
            <Route
              key={item.slug}
              path={`/mouse/${item.slug}`}
              element={<MouseTestPage slug={item.slug} />}
            />
          ))}

          <Route path="/full-test" element={<FullTestPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/guide" element={<GuidePage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
