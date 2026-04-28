// src/components/GamificationPanel.jsx
// Shows the user's current level, points, progress to next level, and earned badges.

import { useHabits } from '../context/HabitContext';

const GamificationPanel = () => {
  const { stats } = useHabits();
  const g = stats?.gamification;

  if (!g) return null;

  const { points, currentLevel, nextLevel, pointsToNext, badges } = g;

  // Progress % toward next level
  const levelProgress = nextLevel
    ? Math.round(((points - currentLevel.min) / (nextLevel.min - currentLevel.min)) * 100)
    : 100;

  // All possible badges (to show locked ones too)
  const ALL_BADGES = [
    { id: 'first_step',  emoji: '🎯', name: 'First Step',  desc: 'Create your first habit' },
    { id: 'on_fire',     emoji: '🔥', name: 'On Fire',     desc: 'Complete a habit' },
    { id: 'consistent',  emoji: '💎', name: 'Consistent',  desc: '10+ total completions' },
    { id: 'centurion',   emoji: '💯', name: 'Centurion',   desc: 'Earn 100+ points' },
    { id: 'power_user',  emoji: '⚡', name: 'Power User',  desc: '5+ active habits' },
  ];

  const earnedIds = new Set(badges.map((b) => b.id));

  return (
    <div className="gami-panel">
      {/* Level & Points */}
      <div className="gami-level-section">
        <div className="gami-level-badge">
          <span className="level-emoji">{currentLevel.emoji}</span>
          <div>
            <span className="level-name">{currentLevel.name}</span>
            <span className="level-points">{points} pts</span>
          </div>
        </div>

        {nextLevel && (
          <div className="gami-progress-wrap">
            <div className="gami-progress-label">
              <span>{pointsToNext} pts to {nextLevel.emoji} {nextLevel.name}</span>
              <span>{levelProgress}%</span>
            </div>
            <div className="gami-progress-bar-bg">
              <div className="gami-progress-bar-fill" style={{ width: `${levelProgress}%` }} />
            </div>
          </div>
        )}

        {!nextLevel && (
          <div className="gami-max-level">🎉 Max Level Reached — You're a Legend!</div>
        )}
      </div>

      {/* Badges */}
      <div className="badges-section">
        <h4 className="badges-title">🏅 Badges</h4>
        <div className="badges-grid">
          {ALL_BADGES.map((badge) => {
            const earned = earnedIds.has(badge.id);
            return (
              <div
                key={badge.id}
                className={`badge-card ${earned ? 'earned' : 'locked'}`}
                title={badge.desc}
              >
                <span className="badge-emoji">{earned ? badge.emoji : '🔒'}</span>
                <span className="badge-name">{badge.name}</span>
                {!earned && <span className="badge-hint">{badge.desc}</span>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default GamificationPanel;
