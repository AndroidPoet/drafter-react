import { describe, expect, it } from 'vitest';
import {
  ChartAxis,
  ChartBounds,
  RadialLayout,
  areaPath,
  arcPath,
  maxValue,
  normalizedLabels,
  paletteAt,
  polylinePath,
  sectorPath,
  smoothPath,
} from '../src/index.js';

describe('ChartAxis', () => {
  it('test_gridStep_ratioAboveFive_returnsDoubleBase', () => {
    expect(ChartAxis.gridStep(60)).toBe(20);
  });

  it('test_gridStep_ratioAboveTwo_returnsBase', () => {
    expect(ChartAxis.gridStep(30)).toBe(10);
  });

  it('test_gridStep_ratioAtMostTwo_returnsHalfBase', () => {
    expect(ChartAxis.gridStep(15)).toBe(5);
    expect(ChartAxis.gridStep(100)).toBe(50);
  });

  it('test_gridStep_nonPositiveOrNaN_returnsOne', () => {
    expect(ChartAxis.gridStep(0)).toBe(1);
    expect(ChartAxis.gridStep(-5)).toBe(1);
    expect(ChartAxis.gridStep(NaN)).toBe(1);
    expect(ChartAxis.gridStep(Infinity)).toBe(1);
  });

  it('test_ticks_positiveCount_returnsInclusiveEvenSteps', () => {
    expect(ChartAxis.ticks(100, 4)).toEqual([0, 25, 50, 75, 100]);
    expect(ChartAxis.ticks(100, 0)).toEqual([]);
  });
});

describe('ChartBounds', () => {
  it('test_padded_defaultPadding_insetsTenPercentPerEdge', () => {
    const bounds = ChartBounds.padded({ width: 200, height: 100 });

    expect([bounds.left, bounds.top, bounds.right, bounds.bottom]).toEqual([20, 10, 180, 90]);
    expect([bounds.width, bounds.height]).toEqual([160, 80]);
  });

  it('test_insets_explicitEdges_subtractsEachEdge', () => {
    const bounds = ChartBounds.insets({ width: 200, height: 100 }, 10, 5, 30, 15);

    expect([bounds.left, bounds.top, bounds.right, bounds.bottom]).toEqual([10, 5, 170, 85]);
  });
});

describe('RadialLayout', () => {
  it('test_constructor_wideBox_usesShorterSideForRadius', () => {
    const layout = new RadialLayout({ width: 200, height: 100 }, 0.8);

    expect(layout.center).toEqual({ x: 100, y: 50 });
    expect(layout.radius).toBe(40);
  });

  it('test_pointAt_quarterTurn_pointsDownTheScreen', () => {
    const layout = new RadialLayout({ width: 200, height: 200 }, 1);

    const p = layout.pointAt(Math.PI / 2, 50);

    expect(p.x).toBeCloseTo(100);
    expect(p.y).toBeCloseTo(150);
  });
});

describe('paths', () => {
  const points = [
    { x: 0, y: 10 },
    { x: 10, y: 0 },
    { x: 20, y: 10 },
  ];

  it('test_polylinePath_points_joinsWithStraightSegments', () => {
    expect(polylinePath(points)).toBe('M0,10L10,0L20,10');
    expect(polylinePath([])).toBe('');
  });

  it('test_smoothPath_fewerThanThreePoints_fallsBackToPolyline', () => {
    expect(smoothPath(points.slice(0, 2))).toBe('M0,10L10,0');
  });

  it('test_smoothPath_threePoints_usesOneSixthCatmullRomTangents', () => {
    // Segment 0: p0=p1=(0,10), p2=(10,0), p3=(20,10)
    //   c1 = p1 + (p2-p0)/6 = (1.67, 8.33); c2 = p2 - (p3-p1)/6 = (6.67, 0)
    // Segment 1: p0=(0,10), p1=(10,0), p2=p3=(20,10)
    //   c1 = (13.33, 0); c2 = p2 - (p3-p1)/6 = (18.33, 8.33)
    expect(smoothPath(points)).toBe(
      'M0,10C1.67,8.33 6.67,0 10,0C13.33,0 18.33,8.33 20,10'
    );
  });

  it('test_areaPath_openLine_closesDownToBaseline', () => {
    expect(areaPath('M0,10L20,10', 0, 20, 50)).toBe('M0,10L20,10L20,50L0,50Z');
    expect(areaPath('', 0, 20, 50)).toBe('');
  });

  it('test_arcPath_quarterTurn_drawsSmallClockwiseArc', () => {
    expect(arcPath(0, 0, 10, 0, Math.PI / 2)).toBe('M10,0A10,10 0 0 1 0,10');
  });

  it('test_arcPath_fullTurn_splitsIntoTwoArcs', () => {
    expect(arcPath(0, 0, 10, 0, Math.PI * 2).match(/A/g)).toHaveLength(2);
  });

  it('test_sectorPath_zeroInnerRadius_closesThroughCenter', () => {
    expect(sectorPath(0, 0, 0, 10, 0, Math.PI / 2)).toBe('M10,0A10,10 0 0 1 0,10L0,0Z');
  });

  it('test_sectorPath_innerRadius_returnsAlongInnerArcCounterClockwise', () => {
    expect(sectorPath(0, 0, 5, 10, 0, Math.PI / 2)).toBe(
      'M10,0A10,10 0 0 1 0,10L0,5A5,5 0 0 0 5,0Z'
    );
  });
});

describe('data helpers', () => {
  it('test_normalizedLabels_shortInput_padsWithEmptyStrings', () => {
    expect(normalizedLabels(['a'], 3)).toEqual(['a', '', '']);
    expect(normalizedLabels(['a', 'b', 'c'], 2)).toEqual(['a', 'b']);
    expect(normalizedLabels(['a'], 0)).toEqual([]);
  });

  it('test_maxValue_emptyOrNegative_returnsZero', () => {
    expect(maxValue([])).toBe(0);
    expect(maxValue([-3, -1])).toBe(0);
    expect(maxValue([2, 9, 4])).toBe(9);
  });

  it('test_paletteAt_indexPastEnd_wraps', () => {
    expect(paletteAt(8)).toBe(paletteAt(0));
  });
});
