import Link from 'next/link';
import Image from 'next/image';

export const Logo = () => (
    <span className="brand">
        <Link href="/">
            <Image
                src="/logoappel.jpg"
                alt="De Groene Appel"
                width={48}
                height={48}
                className="brand__logo"
                priority
            />
            <span className="company-name">De Groene Appel</span>
            <span className="brand__subtitle">diëtistenpraktijk</span>
        </Link>
  </span>
);