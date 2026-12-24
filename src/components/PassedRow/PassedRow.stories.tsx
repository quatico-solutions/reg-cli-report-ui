import type { Meta, StoryObj } from '@storybook/react-vite';
import { createRegEntity } from '../../mocks';
import { PassedRow } from './PassedRow';

const meta: Meta<typeof PassedRow> = {
  component: PassedRow,
};

export default meta;

export const Overview: StoryObj<typeof PassedRow> = {
  args: {
    href: '#',
    entity: createRegEntity({
      id: 'passed-sample.png',
      name: 'path/to/sample.png',
    }),
  },
};
