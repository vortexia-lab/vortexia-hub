import React from 'react';
import { Link } from 'react-router-dom';
import { GamepadIcon, ArrowRightIcon, TrophyIcon, UsersIcon, CoinIcon } from '../components/Icons';
import { useAppContext } from '../context/AppContext';
import MatchCard from '../components/MatchCard';

const HomePage: React.FC = () => {
    const { matches, users } = useAppContext();

    const featuredMatches = matches
        .filter(m => m.status === 'open' && m.playersCount < m.slots)
        .slice(0, 3);

    return (
        <div className="space-y-20">
            {/* Hero Section */}
            <section className="text-center py-20">
                <h1 className="text-5xl md:text-7xl font-extrabold text-white animate-glow">
                    Join The Ultimate Free Fire Arena
                </h1>
                <p className="mt-4 text-lg md:text-xl text-gray-300 max-w-3xl mx-auto">
                    Compete in daily matches, climb the leaderboards, and win real prizes. Your battle for glory starts now.
                </p>
                <div className="mt-8 flex justify-center gap-4">
                    <Link
                        to="/br-matches"
                        className="inline-flex items-center justify-center gap-2 bg-brand-accent hover:bg-red-700 text-white font-bold py-3 px-8 rounded-full transition-all hover:shadow-[0_0_15px_rgba(255,74,87,0.8)] text-lg"
                    >
                        Explore Matches <ArrowRightIcon className="h-5 w-5" />
                    </Link>
                    <Link
                        to="/auth"
                        className="inline-flex items-center justify-center bg-brand-secondary hover:bg-brand-primary text-white font-bold py-3 px-8 rounded-full transition-all border border-white/10"
                    >
                        Create an Account
                    </Link>
                </div>
            </section>

            {/* How It Works Section */}
            <section>
                <h2 className="text-3xl font-bold text-white text-center mb-12">How It Works</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                    <div className="bg-brand-secondary p-8 rounded-lg border border-white/10">
                        <div className="flex items-center justify-center h-16 w-16 rounded-full bg-brand-purple mx-auto mb-4">
                            <UsersIcon className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-white">1. Create an Account</h3>
                        <p className="text-gray-400 mt-2">Sign up in seconds and get a welcome bonus to start your journey.</p>
                    </div>
                    <div className="bg-brand-secondary p-8 rounded-lg border border-white/10">
                         <div className="flex items-center justify-center h-16 w-16 rounded-full bg-brand-accent mx-auto mb-4">
                            <GamepadIcon className="h-8 w-8 text-white" />
                        </div>
                        <h3 className="text-xl font-bold text-white">2. Join a Match</h3>
                        <p className="text-gray-400 mt-2">Browse our wide variety of daily matches and join the one that suits your style.</p>
                    </div>
                    <div className="bg-brand-secondary p-8 rounded-lg border border-white/10">
                         <div className="flex items-center justify-center h-16 w-16 rounded-full bg-brand-green mx-auto mb-4">
                            <TrophyIcon className="h-8 w-8 text-black" />
                        </div>
                        <h3 className="text-xl font-bold text-white">3. Compete & Win</h3>
                        <p className="text-gray-400 mt-2">Show your skills in the arena, climb the ranks, and win coin prizes.</p>
                    </div>
                </div>
            </section>

            {/* Featured Matches Section */}
            {featuredMatches.length > 0 && (
                <section>
                    <h2 className="text-3xl font-bold text-white text-center mb-12">Featured Matches</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {featuredMatches.map(match => (
                            <MatchCard key={match.matchId} match={match} />
                        ))}
                    </div>
                     <div className="text-center mt-12">
                         <Link
                            to="/br-matches"
                            className="text-brand-accent font-semibold hover:underline"
                        >
                           View All Matches &rarr;
                        </Link>
                    </div>
                </section>
            )}

             {/* Stats Section */}
            <section className="bg-brand-secondary py-12 rounded-lg border border-white/10">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center max-w-4xl mx-auto">
                    <div>
                        <UsersIcon className="h-10 w-10 text-brand-purple mx-auto mb-2" />
                        <p className="text-4xl font-bold text-white">{users.length - 1}+</p>
                        <p className="text-gray-400">Active Players</p>
                    </div>
                    <div>
                        <TrophyIcon className="h-10 w-10 text-brand-green mx-auto mb-2" />
                        <p className="text-4xl font-bold text-white">150+</p>
                        <p className="text-gray-400">Matches Daily</p>
                    </div>
                    <div>
                        <CoinIcon className="h-10 w-10 text-yellow-400 mx-auto mb-2" />
                        <p className="text-4xl font-bold text-white">10,000+</p>
                        <p className="text-gray-400">Coins Won Daily</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default HomePage;
