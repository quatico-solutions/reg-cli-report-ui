import type { Meta, StoryObj } from '@storybook/react-vite';
import { Pages } from './Pages';

const meta: Meta<typeof Pages> = {
  component: Pages,
};

export default meta;

export const Overview: StoryObj<typeof Pages> = {
  args: {
    page: 5,
    pages: 20,
    range: '401–500 of 1960',
    onChange: () => {},
  },
};
