import "./globals.css";

export const metadata = {
  title: "F.R.I.D.A.Y. OS Overlay",
  description: "Futuristic Voice-Controlled Windows Automation Interface Dashboard",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased font-mono">
      <body className="min-h-full flex flex-col bg-black text-white">{children}</body>
    </html>
  );
}
