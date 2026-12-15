import { Container, LinkButton } from "../components/ui.jsx";

export default function NotFound() {
  return (
    <Container className="py-24 text-center">
      <p className="font-display text-6xl font-bold text-[var(--accent-text)]">404</p>
      <h1 className="mt-4 text-2xl">We can't find that page.</h1>
      <p className="mt-2 text-[var(--muted)]">It may have moved, or the link is wrong.</p>
      <LinkButton to="/" className="mt-8">Back to the shop</LinkButton>
    </Container>
  );
}
