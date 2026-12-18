import './globals.css';
export const metadata = {
  title: 'One in a Parameter · AI Trivia',
  description: 'Find rare AI answers in a seven-prompt forward pass.'
};
export default function Layout({
  children
}: {
  children: React.ReactNode;
}) {
  return <html lang="en"><body>{children}</body></html>;
}
