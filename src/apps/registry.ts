export type MiniApp = { slug: string; name: string; description: string; emoji: string };

export const apps: MiniApp[] = [
  {
    slug: "secret-santa",
    name: "Secret Santa",
    description: "Draw random gift pairs, with optional no-match rules.",
    emoji: "🎁",
  },
];
