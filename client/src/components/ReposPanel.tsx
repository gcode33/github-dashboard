import { formatDistanceToNow } from 'date-fns'

interface Repo {
  name: string
  url: string
  stars: number
  forks: number
  language: string | null
  pushedAt: string | null
  isPrivate: boolean
}

interface Props { data: Repo[] | undefined; isLoading: boolean }

export default function ReposPanel({ data, isLoading }: Props) {
  return (
    <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
      <h2 className="text-sm font-semibold text-gray-300 mb-4">Recent Repos</h2>
      {isLoading && <div className="text-gray-500 text-sm">Loading...</div>}
      {data && (
        <div className="space-y-2">
          {data.map((repo, i) => (
            <a key={i} href={repo.url} target="_blank" rel="noreferrer"
              className="flex items-center justify-between p-3 rounded-lg border border-gray-800 hover:border-gray-600 transition-colors">
              <div className="min-w-0">
                <div className="text-sm font-medium text-white truncate">{repo.name.split('/')[1]}</div>
                <div className="text-xs text-gray-500 mt-0.5">
                  {repo.language && <span className="mr-2">{repo.language}</span>}
                  {repo.pushedAt && <span>pushed {formatDistanceToNow(new Date(repo.pushedAt))} ago</span>}
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0 text-xs text-gray-500">
                {repo.stars > 0 && <span>★ {repo.stars}</span>}
                {repo.isPrivate && <span className="text-gray-600">private</span>}
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}