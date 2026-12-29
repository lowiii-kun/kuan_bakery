import "./globals.css";
export const metadata = { title: "Bakery owner", robots: { index: false, follow: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;600&family=Fraunces:wght@600&display=swap" /></head>
      <body>{children}</body>
    </html>
  );
}
