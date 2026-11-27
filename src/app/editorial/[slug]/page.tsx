import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EDITORIAL_ARTICLES, findArticleBySlug } from "@/lib/editorial";

export async function generateStaticParams() {
  return EDITORIAL_ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = findArticleBySlug(slug);
  if (!article) return { title: "Article Not Found", robots: { index: false, follow: false } };

  return {
    title: article.title,
    description: article.summary,
    alternates: { canonical: `/editorial/${article.slug}` },
  };
}

export default async function EditorialArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = findArticleBySlug(slug);
  if (!article) notFound();

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://aitoolsdirectory-three.vercel.app";
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
    author: { "@type": "Person", name: article.author },
    mainEntityOfPage: `${siteUrl}/editorial/${article.slug}`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-4 text-xs text-muted">
          <Link href="/" className="hover:text-brand">Home</Link> ›{" "}
          <Link href="/editorial" className="hover:text-brand">Editorial</Link> ›{" "}
          <span className="text-ink">{article.category}</span>
        </nav>

        <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">{article.title}</h1>
        <div className="mt-3 text-xs text-muted">
          By {article.author} · Updated {article.updatedAt} · {article.readMinutes} min read
        </div>
        <p className="mt-5 text-base leading-relaxed text-secondary">{article.summary}</p>

        <div className="mt-8 space-y-6">
          {article.sections.map((sec) => (
            <section key={sec.heading} className="rounded-2xl border border-line bg-surface p-6">
              <h2 className="text-lg font-bold text-ink">{sec.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-secondary">{sec.body}</p>
            </section>
          ))}
        </div>
      </article>
    </>
  );
}
