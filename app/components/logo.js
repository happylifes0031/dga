import Link from 'next/link';
import Image from 'next/image';

export const Logo = () => (
    <div className="brand">
        <Link href="/">
            <Image
                src="/logoappel.jpg"
                alt="De Groene Appel"
                width={48}
                height={48}
                className="brand__logo"
                priority
            />
        </Link>
        <div className='brand__text'>
            <span>De Groene Appel</span>
            <span className='brand__subtitle'>diëtistenpraktijk</span>
        </div>
    </div>
);