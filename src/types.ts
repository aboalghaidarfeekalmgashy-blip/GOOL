export interface Player {
  id: string;
  name: string;
  photo: string;
  position: 'Goalkeeper' | 'Defender' | 'Midfielder' | 'Forward';
  nationality: string;
  age: number;
  height: string;
  shirtNumber: number;
  currentTeamId: string;
  currentTeamName: string;
  goals: number;
  assists: number;
  cleanSheets: number;
  yellowCards: number;
  redCards: number;
  rating: number;
  marketValue: string;
  bio: string;
  caps: number;
  trophies: string[];
}

export interface TeamStats {
  wins: number;
  draws: number;
  losses: number;
  goalsScored: number;
  goalsConceded: number;
  yellowCards: number;
  redCards: number;
  points?: number;
}

export interface Team {
  id: string;
  name: string;
  logo: string;
  coverImage: string;
  coach: string;
  stadium: string;
  founded: string;
  colors: string[];
  standingsPos: number;
  points: number;
  goalsDiff: string;
  stats: TeamStats;
  squad: Player[];
}

export type MatchEventType = 'GOAL' | 'CARD_YELLOW' | 'CARD_RED' | 'SUB' | 'PENALTY' | 'OWN_GOAL';

export interface MatchEvent {
  id: string;
  minute: number;
  type: MatchEventType;
  teamId: string; // which team triggered it
  player1: string; // main player (scorer, player carded, sub in)
  player2?: string; // auxiliary player (assistant, sub out)
  detail?: string; // detail info
}

export interface LineupPlayer {
  id: string;
  name: string;
  number: number;
  position: string;
  x: number; // percentage width on field visual (e.g. 50 is center)
  y: number; // percentage height scroll (e.g. 90 is near goal)
}

export interface TeamLineup {
  formation: string;
  startingXI: LineupPlayer[];
  bench: LineupPlayer[];
}

export interface MatchStats {
  possession: [number, number]; // [home, away] out of 100
  shots: [number, number];
  shotsOnTarget: [number, number];
  fouls: [number, number];
  corners: [number, number];
  offsides: [number, number];
  saves: [number, number];
  yellowCards: [number, number];
  redCards: [number, number];
}

export interface Match {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  homeTeamName: string;
  awayTeamName: string;
  homeTeamLogo: string;
  awayTeamLogo: string;
  homeScore: number;
  awayScore: number;
  date: string; // ISO or date string
  time: string; // e.g., '19:45'
  status: 'UPCOMING' | 'LIVE' | 'HT' | 'FT';
  minute?: number; // active minute if LIVE
  competitionId: string;
  competitionName: string;
  venue: string;
  referee: string;
  events: MatchEvent[];
  stats: MatchStats;
  lineups?: {
    home: TeamLineup;
    away: TeamLineup;
  };
  aiPrediction?: {
    homeWinChance: number;
    drawChance: number;
    awayWinChance: number;
    analysis: string;
    forecastScore: string;
  };
  villageName?: string;
  isVillageMatch?: boolean;
  pitchType?: string;
  localSponsor?: string;
}

export interface StandingRow {
  teamId: string;
  teamName: string;
  logo: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  form: string[]; // e.g., ['W', 'D', 'W', 'L', 'W']
}

export interface Competition {
  id: string;
  name: string;
  logo: string;
  country: string;
  type: 'LEAGUE' | 'KNOCKOUT' | 'GROUP_STAGE';
  standings: StandingRow[];
  logoBg: string; // background accent color
}

export interface Tournament {
  id: string;
  name: string;
  logo: string;
  type: 'LEAGUE' | 'KNOCKOUT' | 'GROUP_STAGE';
  teams: string[]; // Team IDs
  matches: Match[];
  standings: StandingRow[];
  bracket?: {
    stages: {
      name: string; // "Quarter Finals", "Semi Finals", "Final"
      rounds: {
        id: string;
        team1Id?: string;
        team2Id?: string;
        score1?: number;
        score2?: number;
        matchId?: string;
      }[];
    }[];
  };
  creatorId: string; // To allow simulated user editing
}

export interface NewsArticle {
  id: string;
  title: string;
  titleAr: string;
  image: string;
  summary: string;
  summaryAr: string;
  content: string;
  contentAr: string;
  category: 'Leagues' | 'Transfers' | 'Tactics' | 'International';
  date: string;
  author: string;
  views: number;
  likes: number;
  seoKeywords: string[];
  aiSummary?: string;
  aiSummaryAr?: string;
  isBreaking?: boolean;
}

export interface VideoClip {
  id: string;
  title: string;
  titleAr: string;
  thumbnail: string;
  url: string; // Simulated Embed
  category: 'Highlights' | 'Goals' | 'Interviews' | 'Press';
  duration: string;
  views: number;
  date: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN' | 'SUPERADMIN';
  favoriteTeams: string[]; // ids
  favoritePlayers: string[]; // ids
  favoriteCompetitions: string[]; // ids
  avatar: string;
}

export interface SavedNotification {
  id: string;
  title: string;
  titleAr: string;
  body: string;
  bodyAr: string;
  timestamp: string;
  read: boolean;
  type: 'goal' | 'match_start' | 'match_end' | 'card' | 'news';
}

export interface Supervisor {
  id: string;
  name: string;
  email: string;
  role: 'Full CRUD' | 'Scorekeeper' | 'News Editor';
  status: 'Active' | 'Suspended';
  lastActive: string;
}

