import Link from 'next/link';
import Image from 'next/image';

export const Logo = () => (
    <div className="brand brand--center">
        <Link href="/" className="nav__link">
            <Image
                src="/logoappel.jpg"
                alt="De Groene Appel"
                width={48}
                height={48}
                className="brand__logo"
                priority
            />
            <div className="brand__text">
                <div className="brand__title">De Groene Appel</div>
                <div className="brand__subtitle">diëtistenpraktijk</div>
            </div>
        </Link>
  </div>
);