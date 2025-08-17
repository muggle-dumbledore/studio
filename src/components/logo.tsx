import Link from 'next/link';
import { Terminal } from 'lucide-react';

export default function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2">
      <Terminal className="h-6 w-6 text-primary" />
      <span className="text-xl font-bold text-primary">Wireframe AI</span>
    </Link>
  );
}
