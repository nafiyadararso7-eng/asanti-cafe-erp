import type { Preview } from '@storybook/react';
import '../src/index.css';
import '../src/i18n';

const preview: Preview = {
  parameters: {
    backgrounds: {
      default: 'cream',
      values: [
        { name: 'cream', value: '#fdf6ea' },
        { name: 'espresso', value: '#1c140d' },
      ],
    },
    controls: {
      matchers: { color: /(background|color)$/i, date: /Date$/i },
    },
  },
};

export default preview;
