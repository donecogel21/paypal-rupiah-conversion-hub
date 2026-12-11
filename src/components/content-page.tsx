import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowUpRight, BookOpen, Clock, Search } from 'lucide-react';
import { usePreferences } from '@/components/preferences';
import { ContactLink, PageHeading } from '@/components/site';
import { readingMinutes, type Article } from '@/lib/articles';

type Item = { t: string; d?: string };

export function ArticleCard({ article }: { article: Article }) {
  const { tr } = usePreferences();
  return (
    <Link to="/blog/$slug" params={{ slug: article.slug }} className="article-card">
      <span className="article-topic">{tr(article.topic)}</span>
      <h3>{tr(article.title)}</h3>
      <p>{tr(article.description)}</p>
      <span className="article-meta"><Clock size={12} />{readingMinutes(article.body)} {tr('menit baca')}<ArrowUpRight size={14} /></span>
    </Link>
  );
}

/** A searchable list of articles; every card is a link to the article's own page. */
export function ArticleList({ title, description, eyebrow, articles }: { title: string; description: string; eyebrow: string; articles: Article[] }) {
  const { tr } = usePreferences();
  const [query, setQuery] = useState('');
  const needle = query.toLocaleLowerCase();
  const filtered = articles.filter((a) => `${tr(a.title)} ${tr(a.description)} ${a.topic}`.toLocaleLowerCase().includes(needle));

  return (
    <main className="site-width section">
      <PageHeading eyebrow={eyebrow} title={title} description={description} />
      <div className="search-box">
        <Search size={18} aria-hidden="true" />
        <input type="search" aria-label={tr('Cari artikel')} placeholder={tr('Cari artikel top up atau panduan PayPal…')} value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <div className="article-grid">
        {filtered.map((a) => <ArticleCard key={a.slug} article={a} />)}
      </div>
      {filtered.length === 0 && <p className="muted">{tr('Tidak ada artikel yang sesuai dengan pencarian Anda.')}</p>}
    </main>
  );
}

/** A simple grid of short topics, each with a button to ask the admin about it. */
export function ContentPage({ title, description, eyebrow, items }: { title: string; description: string; eyebrow: string; items: Item[] }) {
  const { tr } = usePreferences();
  return (
    <main className="site-width section">
      <PageHeading eyebrow={eyebrow} title={title} description={description} />
      <div className="article-grid">
        {items.map((item) => (
          <article key={item.t} className="article-card">
            <BookOpen size={22} className="text-primary" />
            <h3>{tr(item.t)}</h3>
            {item.d && <p>{tr(item.d)}</p>}
            <ContactLink service={item.t} label="Tanya admin" />
          </article>
        ))}
      </div>
    </main>
  );
}
