import { Helmet } from "react-helmet-async";
import { SITE } from "@/config/site";
import { useLang, type Lang } from "@/i18n/LanguageContext";

interface SEOProps {
  title: string;
  description: string;
  path: string;
  image?: string;
  noIndex?: boolean;
  languages?: Lang[];
}

const DEFAULT_IMAGE = `${SITE.url}/og-image.jpeg`;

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
  languages = ["en", "de", "fr"],
}: SEOProps) => {
  const { lang } = useLang();
  const fullTitle = title.includes(SITE.name)
    ? title
    : `${title} | ${SITE.name}`;

  const normalizedPath = path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
  const localeUrl = (locale: "en" | "de" | "fr") =>
    makeAbsoluteUrl(`/${locale}${normalizedPath === "/" ? "" : normalizedPath}`);
  const canonicalUrl = localeUrl(lang);
  const imageUrl = makeAbsoluteUrl(image);
  const ogLocale = lang === "fr" ? "fr_FR" : lang === "de" ? "de_DE" : "en_US";

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />

      {noIndex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <>
          <link rel="canonical" href={canonicalUrl} />
          {languages.map((locale) => (
            <link key={locale} rel="alternate" hrefLang={locale} href={localeUrl(locale)} />
          ))}
          <link rel="alternate" hrefLang="x-default" href={localeUrl(languages.includes("en") ? "en" : "de")} />
        </>
      )}

      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:locale" content={ogLocale} />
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
