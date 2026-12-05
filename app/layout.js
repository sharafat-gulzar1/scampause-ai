import "./globals.css";

export const metadata = {
  title: "ScamPause AI — Stop. Think. Verify.",
  description:
    "Your AI-powered shield against online scams. Check suspicious SMS, WhatsApp messages, and emails before clicking, paying, or sharing information.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="min-h-full bg-[#060d1f] text-slate-100 font-sans selection:bg-blue-500/30 selection:text-blue-100">
        {children}
      </body>
    </html>
  );
}
