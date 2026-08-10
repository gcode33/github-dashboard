export interface User {
  id: string
  githubId: string
  username: string
  avatarUrl: string
  createdAt: string
}

export interface PullRequest {
  id: number
  title: string
  html_url: string
  repository_url: string
  created_at: string
  updated_at: string
  labels: { name: string; color: string }[]
  user: { login: string; avatar_url: string }
}

export interface Issue {
  id: number
  title: string
  html_url: string
  repository_url: string
  created_at: string
  updated_at: string
  labels: { name: string; color: string }[]
}

export interface CIStatus {
  repo: string
  repoUrl: string
  status: string
  runUrl: string | null
  branch: string | null
  updatedAt: string | null
}

export interface Repo {
  name: string
  url: string
  stars: number
  forks: number
  language: string | null
  pushedAt: string | null
  isPrivate: boolean
}