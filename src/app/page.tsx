import Game from './Game';
export const dynamic = 'force-dynamic';
export default function Home() {
  return <Game judge={Boolean(process.env.OPENAI_API_KEY)} />;
}
