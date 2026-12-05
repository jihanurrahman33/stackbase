import { ALL_KINDS } from "@/features/resources/kinds";

export function generateStaticParams() {
  return ALL_KINDS.map(({ slug }) => ({ kind: slug }));
}

export default function KindLayout({ children }: LayoutProps<"/[kind]">) {
  return children;
}
