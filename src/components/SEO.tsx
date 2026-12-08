import { Helmet } from "react-helmet-async";
import { SITE } from "@/config/site";
import { localizePath, useLang, type Lang } from "@/i18n/LanguageContext";

interface SEOProps {
  title: string;
  description: string;
  path: string;
  image?: string;
  noIndex?: boolean;
}

const DEFAULT_IMAGE = `${SITE.url}/og-image.jpeg`;
const LANGUAGES: Lang[] = ["en", "de", "fr"];

const makeAbsoluteUrl = (value: string) => {
  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  return `${SITE.url}${value.startsWith("/") ? value : `/${value}`}`;
};

const SEO = ({
  title,
  description,
  path,
  image = DEFAULT_IMAGE,
  noIndex = false,
}: SEOProps) => {
  const { lang } = useLang();
  const fullTitle = title.includes(SITE.name)
    ? title
    : `${title} | ${SITE.name}`;

  const localizedCanonicalPath = localizePath(path, lang);
  const canonicalUrl = makeAbsoluteUrl(localizedCanonicalPath);
  const imageUrl = makeAbsoluteUrl(image);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />

      {noIndex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <>
          <link rel="canonical" href={canonicalUrl} />
          {LANGUAGES.map((language) => (
            <link
              key={language}
              rel="alternate"
              hrefLang={language}
              href={makeAbsoluteUrl(localizePath(path, language))}
            />
          ))}
          <link
            rel="alternate"
            hrefLang="x-default"
            href={makeAbsoluteUrl(localizePath(path, "en"))}
          />
        </>
      )}

      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonicalUrl} />
      <meta
        property="og:locale"
        content={lang === "fr" ? "fr_FR" : lang === "de" ? "de_DE" : "en_US"}
      />
      <meta property="og:locale:alternate" content="en_US" />
      <meta property="og:locale:alternate" content="de_DE" />
      <meta property="og:locale:alternate" content="fr_FR" />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:image:alt" content={SITE.name} />
      <meta property="og:site_name" content={SITE.name} />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
    </Helmet>
  );
};

export default SEO;
