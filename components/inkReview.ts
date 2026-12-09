type Ink = { strokes: readonly { points: readonly { x: number; y: number }[] }[] };

const inkAspectRatio = 1 / 3;

function measure(ink: Ink) {
  const points = ink.strokes.flatMap(stroke => stroke.points);
  if (!points.length) return null;
  const bounds = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
  for (const { x, y } of points) {
    bounds.left = Math.min(bounds.left, x);
    bounds.right = Math.max(bounds.right, x);
    bounds.top = Math.min(bounds.top, y);
    bounds.bottom = Math.max(bounds.bottom, y);
  }
  return bounds;
}

export function reviewInk(name: Ink, affiliation?: Ink) {
  const sender = measure(name);
  if (!sender) return null;
  const organization = affiliation && measure(affiliation);
  const columns = [{ label: '이름', bounds: sender }, ...(organization ? [{ label: '소속', bounds: organization }] : [])];
  const measured = columns.map(({ label, bounds: b }) => {
    // Convert normalized X distances to the same physical units as Y distances.
    const width = (b.right - b.left) * inkAspectRatio;
    const height = b.bottom - b.top;
    const size = Math.max(width, height);
    const vertical = height / Math.max(width, .001);
    const margins = [
      { edge: '왼쪽', distance: b.left * inkAspectRatio, direction: '오른쪽' },
      { edge: '오른쪽', distance: (1 - b.right) * inkAspectRatio, direction: '왼쪽' },
      { edge: '위쪽', distance: b.top, direction: '아래쪽' },
      { edge: '아래쪽', distance: 1 - b.bottom, direction: '위쪽' },
    ];
    const nearest = margins.reduce((closest, margin) => margin.distance < closest.distance ? margin : closest);
    return { label, size, vertical, nearest };
  });
  const placement = measured.find(column => column.size < .085 || column.vertical < .72);
  const margin = measured.find(column => column.nearest.distance < .017);
  const checks = [
    {
      label: '세로로 쓰기',
      tip: placement && (placement.size < .085
        ? placement.label + ' 글씨가 작아요. 한 글자씩 조금 더 크게 써보세요.'
        : placement.label + ' 글씨가 가로로 퍼져 있어요. 위에서 아래로 이어 써보세요.'),
    },
    {
      label: '여백 남기기',
      tip: margin && (margin.label + ' 글씨가 ' + margin.nearest.edge + ' 가장자리에 가까워요. ' + margin.nearest.direction + '으로 조금 띄워 써보세요.'),
    },
  ];
  if (organization && !measured.some(column => column.size < .085)) {
    const gap = sender.bottom - organization.bottom;
    checks.push({
      label: '두 줄 끝 높이 맞추기',
      tip: Math.abs(gap) > .09
        ? (gap > 0 ? '소속' : '이름') + ' 줄의 끝이 더 위에 있어요. 두 줄의 마지막 글자 높이를 비슷하게 맞춰보세요.'
        : undefined,
    });
  }
  return checks;
}
