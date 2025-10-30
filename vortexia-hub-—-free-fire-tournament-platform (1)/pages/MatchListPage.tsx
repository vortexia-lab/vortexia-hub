import React from 'react';
import MatchCard from '../components/MatchCard';
import { Match, MatchType } from '../types';
import { GamepadIcon } from '../components/Icons';

interface MatchListPageProps {
  title: string;
  description: string;
  matches: Match[];
  matchTypes?: MatchType[];
  // FIX: Changed type to Partial<Record<MatchType, string>> to allow providing only relevant titles.
  typeTitles?: Partial<Record<MatchType, string>>;
  gridCols?: string;
}

const MatchListPage: React.FC<MatchListPageProps> = ({
  title,
  description,
  matches,
  matchTypes,
  typeTitles,
  gridCols = 'xl:grid-cols-4'
}) => {

  const renderMatches = () => {
    if (matches.length === 0) {
      return (
        <div className="text-center bg-brand-secondary p-12 rounded-lg border border-white/10">
          <GamepadIcon className="h-16 w-16 mx-auto text-gray-500 mb-4" />
          <h2 className="text-2xl font-bold text-white">No Matches Available</h2>
          <p className="text-gray-400 mt-2">There are currently no scheduled matches of this type. Please check back later!</p>
        </div>
      );
    }

    if (matchTypes && typeTitles) {
      return matchTypes.map(type => {
        const filteredMatches = matches.filter(m => m.type === type);
        if (filteredMatches.length === 0) return null;

        return (
          <div key={type} className="mb-12">
            <h2 className="text-3xl font-bold text-white mb-6 border-l-4 border-brand-accent pl-4">{typeTitles[type]}</h2>
            <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${gridCols} gap-6`}>
              {filteredMatches.map(match => (
                <MatchCard key={match.matchId} match={match} />
              ))}
            </div>
          </div>
        );
      });
    }

    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 ${gridCols} gap-6`}>
        {matches.map(match => (
          <MatchCard key={match.matchId} match={match} />
        ))}
      </div>
    );
  };

  return (
    <div>
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-3">{title}</h1>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto">{description}</p>
      </div>
      {renderMatches()}
    </div>
  );
};

export default MatchListPage;
