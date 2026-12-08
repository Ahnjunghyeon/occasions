type Ink = { strokes: readonly { points: readonly { x: number; y: number }[] }[] };

function measure(ink: Ink) {
  const points = ink.strokes.flatMap(stroke => stroke.points);
  if (!points.length) return null;
  const bounds = { left: 1, right: 0, top: 1, bottom: 0 };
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
  const columns = organization ? [sender, organization] : [sender];
  const heightGap = organization ? organization.top - sender.top : null;
  const checks = [
    {
      label: '세로 배치',
      max: 40,
      passed: columns.every(b => b.bottom - b.top >= .085 && (b.right - b.left) / 3 <= (b.bottom - b.top) * 1.35),
      tip: '너무 작거나 가로로 퍼져 보여요. 글자를 위에서 아래로 써보세요.',
    },
    {
      label: '여백',
      max: organization ? 30 : 60,
      passed: columns.every(b => b.left >= .09 && b.right <= .91 && b.top >= .04 && b.bottom <= .96),
      tip: '글씨가 칸 가장자리에 가까워요. 가장자리에서 조금 띄워 써보세요.',
    },
    ...(heightGap === null ? [] : [{
      label: '두 줄 시작 높이',
      max: 30,
      passed: Math.abs(heightGap) <= .09,
      tip: heightGap > 0
        ? '소속 줄이 이름보다 아래에서 시작해요. 소속의 첫 글자를 조금 위로 옮겨보세요.'
        : '이름 줄이 소속보다 아래에서 시작해요. 이름의 첫 글자를 조금 위로 옮겨보세요.',
    }]),
  ];
  return { checks, score: checks.reduce((sum, check) => sum + (check.passed ? check.max : 0), 0) };
}
