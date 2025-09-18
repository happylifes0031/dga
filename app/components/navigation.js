import Link from 'next/link';

export const Navigation = ({ pages, activePageName, clickedPageName }) => (
  <nav className="nav">
    {pages && pages.map(page => (
      <Link
        key={page.name}
        href={page.href}
        className={
          "nav__link" +
          (activePageName === page.name ? " nav__link--active" : "")
        }
        onClick={() => clickedPageName && clickedPageName(page.name)}
      >
        {page.name}
      </Link>
    ))}
  </nav>
);