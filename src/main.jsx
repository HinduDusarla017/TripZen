import { createRoot } from 'react-dom/client';
import './index.css';

const root = createRoot(document.getElementById('root'));

import('./App.jsx')
  .then(({ default: App }) => {
    root.render(<App />);
  })
  .catch((error) => {
    root.render(
      <pre style={{ padding: 30, color: 'red', whiteSpace: 'pre-wrap' }}>
        {error.message}
      </pre>
    );
  });