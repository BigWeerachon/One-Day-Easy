// ลำดับสำคัญ: โครง → หน้าตา → การเคลื่อนไหว
import "./pattern.css";
import "./skin.css";
import "./motion.css";
export const viewport = { width: "device-width", initialScale: 1 };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" suppressHydrationWarning>{/* ฉบับอังกฤษเปลี่ยน lang ใน Shell */}
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;600;700&family=Kanit:wght@500;700&family=Prompt:wght@500;700&family=Sarabun:wght@400;600&family=Mitr:wght@400;600&family=Chonburi&family=Google+Sans:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
