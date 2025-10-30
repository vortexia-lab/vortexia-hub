import React from 'react';
import { useAppContext } from '../context/AppContext';
import { MatchType } from '../types';
import MatchListPage from './MatchListPage';

const BRMatchesPage: React.FC = () => {
  const { matches, loading } = useAppContext();

  if (loading) {
    return <div className="text-center p-8">Loading matches...</div>;
  }

  const brMatches = matches.filter(m => m.type === MatchType.BR_SURVIVAL || m.type === MatchType.BR_PERKILL);

  return (
    <MatchListPage
      title="Battle Royale Matches"
      description="Outlast and outgun the competition in our classic Battle Royale modes."
      matches={brMatches}
      matchTypes={[MatchType.BR_SURVIVAL, MatchType.BR_PERKILL]}
      typeTitles={{
        [MatchType.BR_SURVIVAL]: 'BR Survival',
        [MatchType.BR_PERKILL]: 'BR Per-Kill'
      }}
    />
  );
};

export default BRMatchesPage;