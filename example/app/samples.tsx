import type { ReactNode } from 'react';
import { DrafterColors, GroupedLineChart, LineChart, StackedLineChart, point } from 'drafter-react';
import { cartesianSamples } from './samples-cartesian';
import { radialSamples } from './samples-radial';

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'];
const revenue = [12, 19, 14, 27, 23, 34, 30].map((v, i) => point(v, months[i]));
const series = [
  { name: 'Android', color: DrafterColors.blue, values: [10, 16, 13, 22, 19, 27, 24] },
  { name: 'iOS', color: DrafterColors.teal, values: [6, 9, 12, 11, 17, 15, 21] },
  { name: 'Web', color: DrafterColors.violet, values: [3, 5, 4, 8, 7, 11, 9] },
];

const lineSamples: { title: string; chart: ReactNode }[] = [
  { title: 'Line', chart: <LineChart points={revenue} scheme="auto" label="Revenue by month" /> },
  { title: 'Grouped line', chart: <GroupedLineChart series={series} categories={months} scheme="auto" /> },
  { title: 'Stacked line', chart: <StackedLineChart series={series} categories={months} scheme="auto" /> },
];

/** Every chart in the library, one sample each. */
export const allSamples = [...lineSamples, ...cartesianSamples, ...radialSamples];
