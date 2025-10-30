import React from 'react';
import { useAppContext } from '../context/AppContext';
import MatchCard from '../components/MatchCard';
import { MatchType } from '../types';
import MatchListPage from './MatchListPage';

const OneVOnePage: React.FC = () => {
  const { matches, loading } = useAppContext();

  if (loading) {
    return <div className="text-center p-8">Loading matches...</div>;
  }

  const oneVoneMatches = matches.filter(m => m.type === MatchType.ONE_V_ONE);
 
  return (
    <MatchListPage
      title="1v1 Duels"
      description="Prove your skill in the ultimate one-on-one showdown."
      matches={oneVoneMatches}
    />
  );
};

export default OneVOnePage;