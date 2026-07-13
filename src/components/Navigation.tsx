import { Link, useLocation } from 'react-router-dom';
import { UserButton } from '@clerk/clerk-react';
import logo from '../assets/logos/ccme-favicon.svg';

interface NavItem {
  name: string;
  path: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { name: 'Plan', path: '/', icon: '📋' },
  { name: 'Explore', path: '/explore', icon: '🔍' },
  { name: 'Settings', path: '/settings', icon: '⚙️' },
];

const Navigation = () => {
  const location = useLocation();

  const isCurrentPath = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;

    if (
      path !== '/' &&
      location.pathname.startsWith(path)
    ) {
      return true;
    }

    return false;
  };

  return (
    // Be mindful of where you place your logo, if its inside of a loop it will appear multiple times
    <>
      {/* Desktop Navigation */}
      <nav className="hidden lg:flex fixed top-0 left-0 right-0 h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 z-10">
        <div className="max-w-[1600px] w-full mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-8">
            {/* Brand */}
            <Link
              to="/"
              className="flex items-center gap-3"
              aria-label="CCMe Planner home"
            >
              <img
                src={logo}
                alt=""
                className="h-10 w-10"
              />

              <div className="leading-tight">
                <p className="text-xl font-bold text-gray-900 dark:text-white">
                  CCMe Planner
                </p>

                <p className="text-xs text-gray-500 dark:text-slate-400">
                  By Students. For Students.
                </p>
              </div>
            </Link>

            {/* Desktop navigation links */}
            <div className="flex items-center gap-3">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 rounded-lg px-4 py-2 transition-colors duration-200 ${
                    isCurrentPath(item.path)
                      ? 'bg-primary/10 text-primary'
                      : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                  }`}
                >
                  <span aria-hidden="true">
                    {item.icon}
                  </span>

                  <span>{item.name}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center">
            <UserButton
              afterSignOutUrl="/sign-in"
              showName={true}
            />
          </div>
        </div>
      </nav>

      {/* Mobile Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 z-10">
        <div className="grid grid-cols-3 gap-1 p-2">
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              aria-current={
                isCurrentPath(item.path)
                  ? 'page'
                  : undefined
              }
              className={`flex flex-col items-center justify-center rounded-lg py-2 transition-colors duration-200 ${
                isCurrentPath(item.path)
                  ? 'bg-primary/10 text-primary'
                  : 'text-gray-600 dark:text-gray-400'
              }`}
            >
              <span
                className="mb-1 text-xl"
                aria-hidden="true"
              >
                {item.icon}
              </span>

              <span className="text-xs">
                {item.name}
              </span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
};

export default Navigation;