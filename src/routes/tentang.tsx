import { usePreferences } from '@/components/preferences';
import { createFileRoute } from '@tanstack/react-router';
import { PageHeading, ContactLink } from '@/components/site';
import { pageMetadata } from '@/lib/metadata';
import content from '@/data/source-content.json';
export const Route=createFileRoute('/tentang')({head:()=>pageMetadata('Tentang Done Cogel','Kenali Done Cogel, jasa top up saldo PayPal di Indonesia.', '/tentang'),component:Page});
function Page(){ const { tr } = usePreferences(); return <main className="site-width reading"><PageHeading eyebrow="TENTANG KAMI" title="Done Cogel" description="Jasa top up saldo PayPal, hadir untuk kebutuhan transaksi Anda."/>{content.about.map((p,i)=><p key={i}>{tr(p)}</p>)}<ContactLink service="top up saldo PayPal"/></main>;}