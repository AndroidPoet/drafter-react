import { describe, expect, it } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import * as drafter from '../src/index.js';
import { GroupedLineChart, LineChart, StackedLineChart, point } from '../src/index.js';
import { cartesianSamples } from '../example/app/samples-cartesian.js';
import { radialSamples } from '../example/app/samples-radial.js';

const samples = [...cartesianSamples, ...radialSamples];

/** Numbers that leaked into markup as text are always a geometry bug. */
const BROKEN_NUMBER = /NaN|Infinity|undefined/;

describe('gallery samples', () => {
  it.each(samples.map((s) => [s.title, s.chart] as const))(
    'test_render_%s_producesFiniteSvgOnTheServer',
    (_title, chart) => {
      const html = renderToStaticMarkup(chart);

      expect(html.startsWith('<svg')).toBe(true);
      expect(html).not.toMatch(BROKEN_NUMBER);
      expect(html).not.toMatch(/ on[a-z]+=/);
    }
  );

  it('test_samples_everyExportedChart_isCovered', () => {
    const exported = Object.keys(drafter).filter(
      (name) => /(Chart|Plot|PlotValues|Heatmap)$/.test(name) && name !== 'Chart'
    );

    const rendered = new Set(
      samples.map((s) => {
        const type = (s.chart as { type?: { name?: string } }).type;
        return type?.name ?? '';
      })
    );

    expect(exported.filter((name) => !rendered.has(name))).toEqual([
      'LineChart',
      'GroupedLineChart',
      'StackedLineChart',
    ]);
  });
});

describe('LineChart', () => {
  it('test_render_validPoints_tracesOneLineWithRidingDot', () => {
    const html = renderToStaticMarkup(<LineChart points={[point(1, 'a'), point(3, 'b'), point(2, 'c')]} />);

    expect(html.match(/class="d-trace"/g)).toHaveLength(1);
    expect(html).toContain('class="d-ride"');
    expect(html).toContain('viewBox="0 0 480 300"');
  });

  it('test_render_animateFalse_omitsAnimationSwitch', () => {
    const html = renderToStaticMarkup(<LineChart points={[point(1), point(2)]} animate={false} />);

    expect(html).not.toMatch(/<svg[^>]* data-animate/);
  });

  it.each([
    ['empty', []],
    ['singlePoint', [point(5)]],
    ['allZero', [point(0), point(0)]],
    ['nan', [point(NaN), point(2)]],
  ])('test_render_%s_rendersEmptyFrameWithoutBrokenNumbers', (_name, points) => {
    const html = renderToStaticMarkup(<LineChart points={points} />);

    expect(html.startsWith('<svg')).toBe(true);
    expect(html).not.toMatch(BROKEN_NUMBER);
  });
});

describe('multi-series lines', () => {
  const series = [
    { name: 'a', color: 'red', values: [1, 2, 3] },
    { name: 'b', color: 'blue', values: [2, 1] },
  ];

  it('test_GroupedLineChart_raggedSeries_padsMissingValuesWithZero', () => {
    const html = renderToStaticMarkup(<GroupedLineChart series={series} categories={['x', 'y', 'z']} />);

    expect(html.match(/class="d-trace"/g)).toHaveLength(2);
    expect(html).toContain('<title>b · z: 0</title>');
    expect(html).not.toMatch(BROKEN_NUMBER);
  });

  it('test_StackedLineChart_twoSeries_drawsTallestBandFirst', () => {
    const html = renderToStaticMarkup(<StackedLineChart series={series} />);

    expect(html.indexOf('stroke="blue"')).toBeLessThan(html.indexOf('stroke="red"'));
  });

  it('test_StackedLineChart_noSeries_rendersEmptyFrame', () => {
    const html = renderToStaticMarkup(<StackedLineChart series={[]} />);

    expect(html).not.toContain('<path');
  });
});
