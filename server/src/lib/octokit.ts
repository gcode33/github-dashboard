import { Octokit } from '@octokit/rest';
import { prisma } from './prisma';

export async function getOctokit(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new Error('User not found');
  return new Octokit({ auth: user.accessToken });
}