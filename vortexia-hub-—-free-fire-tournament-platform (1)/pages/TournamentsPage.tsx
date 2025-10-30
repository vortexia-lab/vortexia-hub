import React from 'react';
import { useAppContext } from '../context/AppContext';
import { MatchType } from '../types';
import MatchListPage from './MatchListPage';

const TournamentsPage: React.FC = () => {
  const { matches, loading } = useAppContext();

  if (loading) {
    return <div className="text-center p-8">Loading tournaments...</div>;
  }

  const tournamentMatches = matches.filter(m => m.type === MatchType.TOURNAMENT);
 
  return (
    <MatchListPage
      title="Tournaments"
      description="The ultimate test of skill. Join our special events for huge prizes!"
      matches={tournamentMatches}
      gridCols="lg:grid-cols-3"
    />
  );
};

export default TournamentsPage;