import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { CoinIcon, GamepadIcon, GiftIcon, AdminIcon, LogoutIcon, BellIcon, InfoIcon, WarningIcon, CloseIcon, YoutubeIcon, WhatsAppIcon, UsersIcon, TrophyIcon, MenuIcon, UserIcon, HomeIcon } from './Icons';
import { Notification, NotificationType } from '../types';
import { YOUTUBE_CHANNEL_URL, ADMIN_WHATSAPP_NUMBER } from '../constants';

const NotificationBanner: React.FC<{ notification: Notification }> = ({ notification }) => {
    const { dismissNotification } = useAppContext();

    const getTheme = (type: NotificationType) => {
        switch (type) {
            case 'reminder':
                return { icon: <BellIcon className="h-6 w-6 text-yellow-300" />, classes: 'bg-yellow-900/50 border-yellow-700' };
            case 'info':
                return { icon: <InfoIcon className="h-6 w-6 text-blue-300" />, classes: 'bg-blue-900/50 border-blue-700' };
            case 'warning':
                return { icon: <WarningIcon className="h-6 w-6 text-orange-400" />, classes: 'bg-orange-900/50 border-orange-700' };
            case 'error':
                return { icon: <WarningIcon className="h-6 w-6 text-red-400" />, classes: 'bg-red-900/50 border-red-700' };
            default:
                return { icon: <InfoIcon className="h-6 w-6 text-gray-300" />, classes: 'bg-brand-primary border-gray-700' };
        }
    };

    const theme = getTheme(notification.type);

    return (
        <div className={`p-3 border-b ${theme.classes} flex items-center justify-between text-sm`}>
            <div className="flex items-center">
                <div className="flex-shrink-0">{theme.icon}</div>
                <p className="ml-3 font-medium text-white">{notification.message}</p>
            </div>
            <button onClick={() => dismissNotification(notification.id)} className="text-gray-400 hover:text-white ml-4">
                <CloseIcon className="h-5 w-5" />
            </button>
        </div>
    )
}

const Footer: React.FC = () => {
    return (
        <footer className="bg-brand-secondary border-t border-white/10 mt-12">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="flex flex-col md:flex-row justify-between items-center text-center md:text-left">
                    <div className="mb-4 md:mb-0">
                        <h3 className="text-xl font-bold text-white">Vortexia Hub</h3>
                        <p className="text-gray-400 text-sm">&copy; {new Date().getFullYear()} Vortexia Hub. All rights reserved.</p>
                    </div>
                    <div className="flex space-x-6">
                        <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
                            <YoutubeIcon className="h-7 w-7" />
                        </a>
                        <a href={`https://wa.me/${ADMIN_WHATSAPP_NUMBER.replace('+', '')}`} target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-white transition-colors">
                            <WhatsAppIcon className="h-7 w-7" />
                        </a>
                    </div>
                </div>
            </div>
        </footer>
    );
};


const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, currentUser, logout, isAdmin, notifications } = useAppContext();
  const navigate = useNavigate();
  const [isDesktopDropdownOpen, setDesktopDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/auth');
  };
  
  const NavLinkItem: React.FC<{ to: string, children: React.ReactNode, isDropdown?: boolean }> = ({ to, children, isDropdown = false }) => (
    <NavLink 
      to={to} 
      onClick={() => setDesktopDropdownOpen(false)}
      className={({ isActive }) => 
        isDropdown
          ? `block px-4 py-2 text-sm rounded-md ${isActive ? 'bg-brand-accent text-white' : 'text-gray-300 hover:bg-brand-primary hover:text-white'}`
          : `relative flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${isActive ? 'text-white' : 'text-gray-300 hover:bg-brand-secondary/50 hover:text-white'}`
      }
    >
      {({ isActive }) => (
        <>
          {children}
          {isActive && !isDropdown && <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3/4 h-0.5 bg-brand-accent rounded-full"></span>}
        </>
      )}
    </NavLink>
  );
  
  const MobileNavLink: React.FC<{ to: string, children: React.ReactNode }> = ({ to, children }) => (
    <NavLink
        to={to}
        onClick={() => setMobileMenuOpen(false)}
        className={({ isActive }) =>
            `block px-3 py-3 rounded-md text-base font-medium ${isActive ? 'bg-brand-accent text-white' : 'text-gray-300 hover:bg-brand-primary hover:text-white'}`
        }
    >
        {children}
    </NavLink>
);

  const displayedNotifications = notifications.filter(n => !n.recipientUid || (currentUser && n.recipientUid === currentUser.uid));


  return (
    <div className="min-h-screen bg-brand-primary font-sans flex flex-col">
      <header className="bg-brand-secondary/80 backdrop-blur-sm sticky top-0 z-50 border-b border-white/10">
        <nav className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <NavLink to="/" className="flex-shrink-0 text-white text-2xl font-bold flex items-center">
                <GamepadIcon className="h-8 w-8 text-brand-accent mr-2 animate-float" />
                Vortexia Hub
              </NavLink>
            </div>
            <div className="hidden md:flex items-center space-x-4">
              <NavLinkItem to="/">
                <HomeIcon className="h-5 w-5 mr-1" /> Home
              </NavLinkItem>
              {/* Matches Dropdown */}
              <div
                className="relative"
                onMouseEnter={() => setDesktopDropdownOpen(true)}
                onMouseLeave={() => setDesktopDropdownOpen(false)}
              >
                <button
                    className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-300 hover:bg-brand-secondary/50 hover:text-white focus:outline-none"
                >
                  <GamepadIcon className="h-5 w-5 mr-1" /> Matches
                  <svg className={`w-4 h-4 ml-1 transition-transform duration-200 ${isDesktopDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>
                {isDesktopDropdownOpen && (
                    <div className="absolute mt-2 w-48 rounded-md shadow-lg bg-brand-secondary ring-1 ring-black ring-opacity-5 z-50 animate-fade-in">
                        <div className="p-1">
                            <NavLinkItem to="/br-matches" isDropdown>BR Matches</NavLinkItem>
                            <NavLinkItem to="/cs-matches" isDropdown>CS Matches</NavLinkItem>
                            <NavLinkItem to="/1v1-matches" isDropdown>1v1 Duels</NavLinkItem>
                            <NavLinkItem to="/tournaments" isDropdown>Tournaments</NavLinkItem>
                        </div>
                    </div>
                )}
              </div>
              
              <NavLinkItem to="/groups">
                <UsersIcon className="h-5 w-5 mr-1" /> Groups
              </NavLinkItem>

              <NavLinkItem to="/giveaway">
                <GiftIcon className="h-5 w-5 mr-1" /> Giveaway
              </NavLinkItem>

              <NavLinkItem to="/leaderboard">
                <TrophyIcon className="h-5 w-5 mr-1" /> Leaderboard
              </NavLinkItem>
              
               {isAdmin && (
                 <NavLinkItem to="/admin">
                    <AdminIcon className="h-5 w-5 mr-1" /> Admin Panel
                </NavLinkItem>
               )}
            </div>
            <div className="flex items-center">
              <div className="hidden md:flex items-center">
                {isAuthenticated && currentUser ? (
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center bg-brand-primary/50 px-3 py-1.5 rounded-full text-white border border-white/10">
                      <CoinIcon className="h-5 w-5 text-yellow-400 mr-2" />
                      <span className="font-semibold">{currentUser.coins}</span>
                    </div>
                    <NavLink to="/profile" className="flex items-center text-gray-300 hover:text-white">
                       <img src={currentUser.avatarUrl} alt="avatar" className="h-9 w-9 p-0.5 bg-brand-primary rounded-full border-2 border-brand-purple" />
                    </NavLink>
                    <button onClick={handleLogout} className="text-gray-300 hover:text-brand-accent p-2 rounded-full">
                      <LogoutIcon className="h-6 w-6" />
                    </button>
                  </div>
                ) : (
                  <NavLink to="/auth" className="bg-brand-accent hover:bg-red-700 text-white font-bold py-2 px-4 rounded-full transition-all hover:shadow-[0_0_15px_rgba(255,74,87,0.8)]">
                    Login / Register
                  </NavLink>
                )}
              </div>
              {/* Mobile Menu Button */}
              <div className="md:hidden">
                  <button onClick={() => setMobileMenuOpen(!isMobileMenuOpen)} className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-brand-primary focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white">
                      <span className="sr-only">Open main menu</span>
                      {isMobileMenuOpen ? <CloseIcon className="h-6 w-6" /> : <MenuIcon className="h-6 w-6" />}
                  </button>
              </div>
            </div>
          </div>
        </nav>

        {/* Mobile menu, show/hide based on menu state. */}
        {isMobileMenuOpen && (
            <div className="md:hidden animate-fade-in" id="mobile-menu">
                <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
                    <MobileNavLink to="/"><HomeIcon className="h-5 w-5 mr-3" />Home</MobileNavLink>
                    <div className="w-full my-2 border-t border-white/10"></div>
                    <h3 className="px-3 pt-2 pb-1 text-xs font-semibold text-gray-400 uppercase tracking-wider">Matches</h3>
                    <MobileNavLink to="/br-matches"><span className="ml-4">BR Matches</span></MobileNavLink>
                    <MobileNavLink to="/cs-matches"><span className="ml-4">CS Matches</span></MobileNavLink>
                    <MobileNavLink to="/1v1-matches"><span className="ml-4">1v1 Duels</span></MobileNavLink>
                    <MobileNavLink to="/tournaments"><span className="ml-4">Tournaments</span></MobileNavLink>
                    <div className="w-full my-2 border-t border-white/10"></div>
                    <MobileNavLink to="/groups"><UsersIcon className="h-5 w-5 mr-3" />Groups</MobileNavLink>
                    <MobileNavLink to="/giveaway"><GiftIcon className="h-5 w-5 mr-3" />Giveaway</MobileNavLink>
                    <MobileNavLink to="/leaderboard"><TrophyIcon className="h-5 w-5 mr-3" />Leaderboard</MobileNavLink>
                    {isAdmin && <MobileNavLink to="/admin"><AdminIcon className="h-5 w-5 mr-3" />Admin Panel</MobileNavLink>}
                </div>
                <div className="pt-4 pb-3 border-t border-white/10">
                    {isAuthenticated && currentUser ? (
                        <div>
                            <div className="flex items-center px-5">
                                <div className="flex-shrink-0">
                                    <img className="h-10 w-10 rounded-full border-2 border-brand-purple" src={currentUser.avatarUrl} alt="" />
                                </div>
                                <div className="ml-3">
                                    <div className="text-base font-medium leading-none text-white">{currentUser.username}</div>
                                    <div className="text-sm font-medium leading-none text-gray-400 flex items-center mt-1">
                                      <CoinIcon className="h-4 w-4 text-yellow-400 mr-1" /> {currentUser.coins}
                                    </div>
                                </div>
                            </div>
                            <div className="mt-3 px-2 space-y-1">
                                <MobileNavLink to="/profile"><UserIcon className="h-5 w-5 mr-3" />My Profile</MobileNavLink>
                                <button onClick={handleLogout} className="w-full text-left flex items-center px-3 py-3 rounded-md text-base font-medium text-gray-300 hover:bg-brand-primary hover:text-white">
                                    <LogoutIcon className="h-5 w-5 mr-3" />Logout
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="px-2">
                             <MobileNavLink to="/auth">Login / Register</MobileNavLink>
                        </div>
                    )}
                </div>
            </div>
        )}
      </header>

      {/* Notification Area */}
      {displayedNotifications.length > 0 && (
        <div className="sticky top-16 z-40 bg-brand-secondary shadow-md">
            {displayedNotifications.map(noti => <NotificationBanner key={noti.id} notification={noti} />)}
        </div>
      )}

      <main className="flex-grow animate-slide-in-up">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Layout;