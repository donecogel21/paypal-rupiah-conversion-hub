import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteHeader, SiteFooter } from "../components/site";
import { Analytics } from "../components/analytics";
import { PreferencesProvider } from "../components/preferences";
import { AuthProvider } from "../components/auth-provider";
import { FloatingTestimonials } from "../components/floating-testimonials";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Halaman yang Anda cari tidak ditemukan atau telah dipindahkan.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Terjadi kendala saat memuat halaman
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Silakan muat ulang halaman atau kembali ke beranda.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Muat Ulang
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Ke Beranda
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      {
        title: "JasaTopPay — Jasa Top Up Saldo PayPal, Convert & Jasa Bayar",
      },
      {
        name: "description",
        content:
          "Jasa top up saldo PayPal rate Rp 18.500/USD, jasa convert PayPal ke Rupiah, dan jasa bayar belanja website luar negeri. Bayar via BCA, Mandiri, BRI, DANA, OVO, GoPay. Proses 5–15 menit.",
      },
      {
        name: "keywords",
        content:
          "jasa top up saldo paypal, top up paypal, isi saldo paypal, jasa bayar, jasa bayar belanja luar negeri, jasa convert paypal, convert paypal ke rupiah, top up paypal via dana, top up paypal via bca, jasatoppay, done cogel",
      },
      { name: "author", content: "JasaTopPay (Done Cogel)" },
      { property: "og:site_name", content: "JasaTopPay — Done Cogel" },
      {
        property: "og:title",
        content: "JasaTopPay — Jasa Top Up Saldo PayPal, Convert & Jasa Bayar",
      },
      {
        property: "og:description",
        content:
          "Jasa top up saldo PayPal, convert PayPal ke Rupiah, dan jasa bayar website luar negeri lewat bank lokal & e-wallet.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,500;1,600&family=Cormorant+Garamond:ital,wght@1,500&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "FinancialService",
    "name": "JasaTopPay",
    "alternateName": ["Done Cogel", "TransferCepat"],
    "url": "https://jasatoppay.com",
    "logo": "https://jasatoppay.com/favicon.svg",
    "sameAs": ["https://t.me/paypaldonecogel"],
    "description":
      "Jasa top up saldo PayPal, jasa convert PayPal ke Rupiah, dan jasa bayar belanja luar negeri di Indonesia melalui bank lokal dan e-wallet.",
    "telephone": "+6288274325328",
    "email": "support@donecogel.com",
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
        "opens": "08:00",
        "closes": "22:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": "Sunday",
        "opens": "10:00",
        "closes": "20:00",
      },
    ],
    "priceRange": "$$",
    "areaServed": { "@type": "Country", "name": "Indonesia" },
    "paymentAccepted": "Bank Transfer, BCA, Mandiri, BNI, BRI, DANA, GoPay, OVO, ShopeePay",
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Layanan Jasa PayPal JasaTopPay",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Jasa Top Up Saldo PayPal",
            "url": "https://jasatoppay.com/",
            "description": "Pengisian saldo PayPal dengan pembayaran Rupiah lewat bank lokal dan e-wallet, proses 5–15 menit.",
          },
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Jasa Convert PayPal ke Rupiah",
            "url": "https://jasatoppay.com/convert",
            "description": "Pencairan saldo PayPal ke rekening bank lokal dan e-wallet Indonesia.",
          },
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Jasa Bayar Belanja Website Luar Negeri",
            "url": "https://jasatoppay.com/jasa-bayar",
            "description": "Pembayaran belanja eBay, Amazon, langganan aplikasi, kursus online, dan invoice luar negeri.",
          },
        },
      ],
    },
  };

  return (
    <html lang="id">
      <head>
        <HeadContent />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryClientProvider client={queryClient}>
      <PreferencesProvider>
        <AuthProvider>
          <div className="site-backdrop" aria-hidden="true"><span /><span /><span /></div>
          <SiteHeader />
          <Analytics />
          <Outlet />
          <SiteFooter />
          <FloatingTestimonials />
        </AuthProvider>
      </PreferencesProvider>
    </QueryClientProvider>
  );
}
