import LeaderboardCard from '../components/leaderboard/LeaderboardCard';

export default function Leaderboard() {
  const leaderboardData = [
    { rank: 1, name: 'Citizen 1', level: 4, points: 850 },
    { rank: 2, name: 'Citizen 2', level: 3, points: 700 },
    { rank: 3, name: 'Citizen 3', level: 2, points: 550 },
  ];

  return (
    <div className="container page-wrapper">
      <h1 className="text-gradient mb-6 text-center">Community Leaderboard</h1>
      <p className="text-center mb-8 text-secondary">Top contributors solving hyperlocal problems.</p>
      
      <div style={{ maxWidth: '600px', margin: '0 auto' }}>
        {leaderboardData.map((user) => (
          <LeaderboardCard 
            key={user.rank}
            rank={user.rank}
            name={user.name}
            level={user.level}
            points={user.points}
          />
        ))}
      </div>
    </div>
  );
}
