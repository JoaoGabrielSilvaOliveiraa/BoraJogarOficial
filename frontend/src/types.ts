export interface Founder {
  slug: string;
  name: string;
  nick: string;
  bio: string;
  photo?: string | null;
}
export interface Template {
  id: string;
  name: string;
  type: string;
  game: string;
  category: string;
  top?: string;
  middle?: string;
  bottom?: string;
  art?: string;
  progress?: number;
  hidden?: boolean;
}
export interface Account {
  id: string;
  username: string;
  email: string;
  riotId: string;
  bio: string;
}
export interface Session {
  user: Account | null;
  role: "User" | "Owner" | "Admin" | null;
  loginEnabled: boolean;
  token: string;
}
export interface Art {
  id: string;
  title: string;
  content: string;
  width: number;
  username: string;
  owner: boolean;
  likes: number;
  liked: boolean;
}
export interface Log {
  id: number;
  username: string;
  createdAt: string;
  action: string;
  target: string;
}
