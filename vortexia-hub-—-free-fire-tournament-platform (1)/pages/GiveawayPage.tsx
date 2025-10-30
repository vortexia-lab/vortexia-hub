import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { MatchType } from '../types';
import { YOUTUBE_CHANNEL_URL, ADMIN_WHATSAPP_NUMBER } from '../constants';
import { WhatsAppIcon, GiftIcon, TrophyIcon } from '../components/Icons';

const CountdownTimer: React.FC<{ targetDate: number }> = ({ targetDate }) => {
    const calculateTimeLeft = () => {
        const difference = targetDate - new Date().getTime();
        let timeLeft: { [key: string]: number } = {};

        if (difference > 0) {
            timeLeft = {
                days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((difference / 1000 / 60) % 60),
                seconds: Math.floor((difference / 1000) % 60),
            };
        }
        return timeLeft;
    };

    const [timeLeft, setTimeLeft] = useState(calculateTimeLeft());

    useEffect(() => {
        const timer = setTimeout(() => {
            setTimeLeft(calculateTimeLeft());
        }, 1000);
        return () => clearTimeout(timer);
    });

    const timerComponents = Object.entries(timeLeft).map(([interval, value]) => {
        return (
            <div key={interval} className="flex flex-col items-center justify-center bg-brand-primary/50 p-4 rounded-lg w-28 border border-white/10">
                <span className="text-5xl font-bold text-brand-green animate-glow">{String(value).padStart(2, '0')}</span>
                <span className="text-xs uppercase text-gray-400 mt-1">{interval}</span>
            </div>
        );
    });

    return (
        <div className="flex justify-center space-x-2 md:space-x-4">
            {timerComponents.length ? timerComponents : <span className="text-2xl font-bold text-white">Giveaway is live!</span>}
        </div>
    );
};


const GiveawayPage: React.FC = () => {
    const { matches, joinMatch, addToast, currentUser } = useAppContext();
    const giveawayMatch = matches.find(m => m.type === MatchType.GIVEAWAY);
    
    if (!giveawayMatch) {
        return <div className="text-center p-8 text-white bg-brand-secondary rounded-lg">No giveaway is scheduled at the moment.</div>;
    }

    const isJoined = currentUser && giveawayMatch.players.includes(currentUser.uid);
    const isFull = giveawayMatch.playersCount >= giveawayMatch.slots;

    const handleJoinGiveaway = async () => {
        if (!currentUser) {
            addToast("Please log in to register.", "error");
            return;
        }
        try {
            await joinMatch(giveawayMatch.matchId);
        } catch (error) {
            if (error instanceof Error) addToast(error.message, 'error');
        }
    };
    
    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div className="text-center">
                <h1 className="text-4xl font-extrabold text-white mb-2">Weekly Free Fire Giveaway</h1>
                <p className="text-gray-400 text-lg">A chance to win a Weekly Membership for FREE!</p>
            </div>

            <div className="bg-brand-secondary rounded-lg shadow-2xl p-6 border border-white/10">
                <CountdownTimer targetDate={giveawayMatch.scheduledAt} />
            </div>

            <div className="grid md:grid-cols-2 gap-8">
                <div className="bg-brand-secondary rounded-lg shadow-2xl p-6 border border-brand-green/30 text-center flex flex-col items-center justify-center">
                     <GiftIcon className="h-12 w-12 text-brand-green mb-4"/>
                    <h3 className="text-2xl font-bold text-brand-green mb-3">Get 30 FREE Coins!</h3>
                    <p className="text-gray-300 mb-4 flex-grow">
                        Subscribe to our YouTube channel, take a screenshot, and send it to the admin on WhatsApp.
                    </p>
                    <a
                        href={`https://wa.me/${ADMIN_WHATSAPP_NUMBER.replace('+', '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 w-full inline-flex items-center justify-center bg-green-500 text-white font-bold py-2 px-6 rounded-full hover:bg-green-600 transition-colors"
                    >
                        <WhatsAppIcon className="h-5 w-5 mr-2" />
                        Contact Admin
                    </a>
                </div>
                 <div className="bg-red-900/50 rounded-lg shadow-2xl p-6 border border-red-500/30 text-center flex flex-col items-center justify-center">
                    <TrophyIcon className="h-12 w-12 text-red-400 mb-4"/>
                    <h2 className="text-2xl font-bold text-white">Watch it LIVE!</h2>
                    <p className="text-gray-300 mb-4 flex-grow">
                        The giveaway will be streamed live on our official YouTube channel. Don't miss out!
                    </p>
                    <a 
                        href={YOUTUBE_CHANNEL_URL} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="mt-4 w-full inline-block bg-white text-red-600 font-bold py-2 px-6 rounded-full hover:bg-gray-200 transition-colors"
                    >
                        Go to VORTEXIA LIVE
                    </a>
                </div>
            </div>

            <div className="bg-brand-secondary rounded-lg shadow-2xl p-6 border border-white/10 text-center">
                <h3 className="text-2xl font-bold text-white mb-4">Register Your Slot</h3>
                <div className="w-full bg-brand-primary rounded-full h-4 mb-2 border border-white/10">
                    <div 
                        className="bg-gradient-to-r from-brand-purple to-brand-green h-full rounded-full text-xs text-black font-bold flex items-center justify-center transition-all duration-500" 
                        style={{ width: `${(giveawayMatch.playersCount / giveawayMatch.slots) * 100}%` }}
                    >
                       <span className="mix-blend-difference text-white font-bold">{giveawayMatch.playersCount} / {giveawayMatch.slots}</span>
                    </div>
                </div>
                <button
                    onClick={handleJoinGiveaway}
                    disabled={isJoined || isFull}
                    className={`w-full max-w-sm mx-auto mt-4 py-3 px-4 text-white font-bold rounded-lg transition-all duration-300 text-lg
                        ${isJoined ? 'bg-gray-500 cursor-not-allowed' : ''}
                        ${isFull ? 'bg-red-800 cursor-not-allowed' : ''}
                        ${!isJoined && !isFull ? 'bg-brand-accent hover:bg-red-700 hover:shadow-[0_0_15px_rgba(255,74,87,0.8)] animate-subtle-pulse' : ''}`}
                >
                    {isJoined ? 'You are Registered!' : (isFull ? 'Slots are Full' : 'Register for Free')}
                </button>
            </div>
        </div>
    );
};

export default GiveawayPage;