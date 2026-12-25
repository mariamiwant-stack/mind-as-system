import { useRive } from '@rive-app/react-canvas';

export default function RiveCanvas({
  src,
  onError,
  className,
}: {
  src: string;
  onError: () => void;
  className?: string;
}) {
  const { RiveComponent } = useRive(
    { src, autoplay: true },
    { onLoadError: onError } as never,
  );
  return <RiveComponent className={className} aria-label="Живая печать курса" />;
}
