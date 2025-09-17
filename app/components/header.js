import { Logo } from './logo';
import { Navigation } from './navigation';

export const Header = () => (
    <header className="topbar">
        <div className="container topbar__inner">
            <Logo />
            <Navigation />
        </div>
    </header>
);