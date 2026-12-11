import { createFileRoute, Link, notFound } from '@tanstack/react-router';
import { ArrowRight, ChevronRight, Clock, ListOrdered } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ArticleCard } from '@/components/content-page';
import { usePreferences } from '@/components/preferences';
import { articleSections, findArticle, readingMinutes, relatedArticles } from '@/lib/articles';
import { SITE_URL } from '@/lib/metadata';
import { rupiah, TOPUP_RATE } from '@/lib/paypal';

export const Route = createFileRoute('/blog/$slug')({
  loader: ({ params }) => {
    const article = findArticle(params.slug);
    if (!article) throw notFound();
    return { article, related: relatedArticles(article) };
  },
  head: ({ loaderData, params }) => {
    const article = loaderData?.article;
    if (!article) return { meta: [{ title: 'Artikel tidak ditemukan — Done Cogel' }, { name: 'robots', content: 'noindex' }] };
    const url = `${SITE_URL}/blog/${params.slug}`;
    return {
      meta: [
        { title: `${article.title} — Done Cogel` },
        { name: 'description', content: article.description },
        { property: 'og:title', content: article.title },
        { property: 'og:description', content: article.description },
        { property: 'og:type', content: 'article' },
        { property: 'og:url', content: url },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'robots', content: 'noindex, follow' },
      ],
      links: [{ rel: 'canonical', href: url }],
      scripts: [
        {
          type: 'application/ld+json',
          children: JSON.stringify({
            '@context': 'https://schema.org', '@type': 'Article', headline: article.title, description: article.description,
            inLanguage: 'id', mainEntityOfPage: url, articleSection: article.topic,
            author: { '@type': 'Organization', name: 'Done Cogel' }, publisher: { '@type': 'Organization', name: 'TransferCepat' },
          }),
        },
        {
          type: 'application/ld+json',
          children: JSON.stringify({
            '@context': 'https://schema.org', '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Beranda', item: `${SITE_URL}/` },
              { '@type': 'ListItem', position: 2, name: 'Blog', item: `${SITE_URL}/blog` },
              { '@type': 'ListItem', position: 3, name: article.title, item: url },
            ],
          }),
        },
      ],
    };
  },
  notFoundComponent: () => (
    <main className="site-width section reading">
      <h1>Artikel tidak ditemukan</h1>
      <p><Link to="/blog" className="text-link">Lihat semua artikel</Link></p>
    </main>
  ),
  errorComponent: () => (
    <main className="site-width section reading">
      <h1>Artikel tidak dapat dimuat</h1>
      <p><Link to="/blog" className="text-link">Lihat semua artikel</Link></p>
    </main>
  ),
  component: ArticlePage,
});

function ArticlePage() {
  const { tr } = usePreferences();
  const { article, related } = Route.useLoaderData();
  const sections = articleSections(tr(article.body).replace(/\*+/g, ''));

  return (
    <main className="site-width section">
      <article className="article-page">
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/">{tr('Beranda')}</Link><ChevronRight size={13} />
          <Link to="/blog">Blog</Link><ChevronRight size={13} />
          <span>{tr(article.topic)}</span>
        </nav>
        <h1>{tr(article.title)}</h1>
        <p className="article-lead">{tr(article.description)}</p>
        <p className="article-meta"><Clock size={13} />{readingMinutes(article.body)} {tr('menit baca')} · Done Cogel</p>
        <nav className="toc" aria-labelledby="toc-title">
          <h2 id="toc-title"><ListOrdered size={18} />{tr('Daftar isi')}</h2>
          <ol>{sections.map((sec) => <li key={sec.id}><a href={`#${sec.id}`}>{sec.title}</a></li>)}</ol>
        </nav>
        <div className="article-body">
          {sections.map((sec) => (
            <section key={sec.id} id={sec.id} className="article-section">
              {sec.heading && <h2>{sec.title}</h2>}
              {sec.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
            </section>
          ))}
        </div>
        <aside className="article-cta">
          <div>
            <strong>{tr('Butuh Top Up Saldo PayPal?')}</strong>
            <p>{tr('Rate top up saldo PayPal')} {rupiah(TOPUP_RATE)} / USD. {tr('Hitung total dan buat pesanan dalam satu menit.')}</p>
          </div>
          <Button asChild size="lg"><Link to="/" hash="kalkulator">{tr('Top Up PayPal Sekarang')} <ArrowRight /></Link></Button>
        </aside>
      </article>
      <section className="related" aria-labelledby="related-title">
        <h2 id="related-title">{tr('Artikel terkait')}</h2>
        <div className="article-grid">{related.map((a) => <ArticleCard key={a.slug} article={a} />)}</div>
      </section>
    </main>
  );
}
