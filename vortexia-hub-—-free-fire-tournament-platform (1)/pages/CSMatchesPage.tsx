import React from 'react';
import { useAppContext } from '../context/AppContext';
import { MatchType } from '../types';
import MatchListPage from './MatchListPage';

const CSMatchesPage: React.FC = () => {
  const { matches, loading } = useAppContext();

  if (loading) {
    return <div className="text-center p-8">Loading matches...</div>;
  }

  const csMatches = matches.filter(m => m.type === MatchType.CS_DUO || m.type === MatchType.CS_SQUAD);
  
  return (
    <MatchListPage
      title="Clash Squad Matches"
      description="Team up and take down the opposition in fast-paced squad battles."
      matches={csMatches}
      matchTypes={[MatchType.CS_DUO, MatchType.CS_SQUAD]}
      typeTitles={{
        [MatchType.CS_DUO]: 'Clash Squad - Duo',
        [MatchType.CS_SQUAD]: 'Clash Squad - Squad'
      }}
    />
  );
};

export default CSMatchesPage;