import { SITE_URL, jsonLd } from '../content/business';

interface Props {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}

/** Per-page head tags. React 19 hoists <title>, <meta> and <link> into <head>. */
export function Seo({ title, description, path, noindex = false }: Props) {
  const url = `${SITE_URL}${path}`;
  const image = `${SITE_URL}/brand/proflow-mark.png`;
  const full = `${title} | ProFlow Plumbing`;
  return (
    <>
      <title>{full}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      {noindex && <meta name="robots" content="noindex" />}
      <meta property="og:title" content={full} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image} />
      <meta name="twitter:title" content={full} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      {path === '/' && <script type="application/ld+json">{JSON.stringify(jsonLd())}</script>}
    </>
  );
}
