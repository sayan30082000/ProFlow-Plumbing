/** Hot-linked Unsplash placeholders (ids from docs/shared-content.md). Each one carries a "Placeholder photo" tag on the page. */
export interface Photo {
  id: string;
  alt: string;
  /** intrinsic width and height, for the aspect ratio */
  w: number;
  h: number;
}

export const photos = {
  sinkBlue: { id: '1676210134188-4c05dd172f89', alt: 'A plumber working under a kitchen sink, lit in blue', w: 2000, h: 1333 },
  sinkBlue2: { id: '1676210134190-3f2c0d5cf58d', alt: 'Hands on the pipes under a sink, lit in blue', w: 1600, h: 1067 },
  sinkBlue3: { id: '1676210133055-eab6ef033ce3', alt: 'A plumber in a red shirt reaching into the pipes under a sink', w: 1600, h: 1067 },
  tapDark: { id: '1521207418485-99c705420785', alt: 'Water running from a black tap in a dark room', w: 1400, h: 933 },
  heaterWrench: { id: '1620653713380-7a34b773fef8', alt: 'A wrench on the pipe of a water heater', w: 1600, h: 1067 },
  gloves: { id: '1676210134050-6f12c6898395', alt: 'A technician in red gloves working at a tiled wall', w: 1600, h: 1067 },
  copperWall: { id: '1694827893591-af9b80361599', alt: 'Two copper pipes running through an open wall', w: 1600, h: 1067 },
  roughIn: { id: '1768321913920-d3ac011e0683', alt: 'Exposed pipes in a stud wall before the boards go on', w: 1600, h: 1067 },
  redValve: { id: '1761758674188-2b8e4c89c5e2', alt: 'A red shut-off valve beside a pressure gauge', w: 1600, h: 1067 },
  bathroomPro: { id: '1749532125405-70950966b0e5', alt: 'A plumber working on a fixture in a modern bathroom', w: 1600, h: 1067 },
  wrenches: { id: '1503789146722-cf137a3c0fea', alt: 'Two wrenches lying on a black surface', w: 1600, h: 1067 },
} satisfies Record<string, Photo>;

export const photoUrl = (id: string, w: number) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=72&auto=format&fit=crop`;

export const photoSrcSet = (id: string, widths: number[]) => widths.map((w) => `${photoUrl(id, w)} ${w}w`).join(', ');
