import './globals.css';
import Sidebar from '../components/Sidebar';
export const metadata = { title: 'Stacklivo Social AI Agent', description: 'AI social media scheduling for Stacklivo Solution, Multan.' };
export default function RootLayout({ children }) {
  return <html lang="en"><body>
    <div className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_20%_0%,rgba(0,229,255,.14),transparent_35%),radial-gradient(circle_at_90%_20%,rgba(41,121,255,.16),transparent_35%)]" />
    <Sidebar />
    <main className="relative mx-auto min-h-screen max-w-[1500px] px-4 pb-10 pt-20 sm:px-6 lg:ml-72 lg:px-10 lg:pt-10">{children}</main>
  </body></html>;
}
