import { Container } from "@/components/ui/section";
import { TitleButton } from "@/components/ui/title-button";

export default function NotFound() {
  return (
    <Container className="flex flex-col items-center gap-6 py-24 text-center lg:py-40">
      <h1 className="text-h1 font-normal tracking-[0.03em]">404</h1>
      <p className="text-body text-ink-muted">這個頁面不存在，或是已經搬走了。</p>
      <TitleButton title="回首頁" href="/" vertical={false} />
    </Container>
  );
}
