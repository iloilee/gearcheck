import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from '../../components/navigation/Layout';
import { HomePage } from '../../pages/HomePage';
import { NotFoundPage } from '../../pages/NotFoundPage';
import { PlaceholderPage } from '../../pages/PlaceholderPage';

const DISPLAY_ROUTES = [
  'pixel-test',
  'color-test',
  'uniformity',
  'gradient',
  'contrast',
  'brightness',
  'gamma',
  'sharpness',
  'viewing-angle',
  'backlight-bleed',
  'resolution',
  'refresh-rate',
  'motion-test',
  'aspect-ratio',
];

const KEYBOARD_ROUTES = [
  'key-test',
  'rollover',
  'ghosting',
  'stuck-key',
  'double-press',
  'response-time',
  'key-groups',
  'layout',
];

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
          <Route path="/display" element={<PlaceholderPage title="Display Test" path="/display" />} />
          {DISPLAY_ROUTES.map((slug) => (
            <Route
              key={slug}
              path={`/display/${slug}`}
              element={<PlaceholderPage title={`Display: ${slug}`} path={`/display/${slug}`} />}
            />
          ))}

          <Route path="/keyboard" element={<PlaceholderPage title="Keyboard Test" path="/keyboard" />} />
          {KEYBOARD_ROUTES.map((slug) => (
            <Route
              key={slug}
              path={`/keyboard/${slug}`}
              element={<PlaceholderPage title={`Keyboard: ${slug}`} path={`/keyboard/${slug}`} />}
            />
          ))}

          <Route path="/mouse" element={<PlaceholderPage title="Mouse Test" path="/mouse" />} />
          {MOUSE_ROUTES.map((slug) => (
            <Route
              key={slug}
              path={`/mouse/${slug}`}
              element={<PlaceholderPage title={`Mouse: ${slug}`} path={`/mouse/${slug}`} />}
            />
          ))}

          <Route path="/full-test" element={<PlaceholderPage title="Full Gear Check" path="/full-test" />} />
          <Route path="/about" element={<PlaceholderPage title="About" path="/about" />} />
          <Route path="/guide" element={<PlaceholderPage title="Guide" path="/guide" />} />
          <Route path="/privacy" element={<PlaceholderPage title="Privacy" path="/privacy" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
