import passport from 'passport';
import { Strategy as GitHubStrategy } from 'passport-github2';
import { prisma } from '../lib/prisma.js';

passport.use(new GitHubStrategy({
  clientID: process.env.GITHUB_CLIENT_ID!,
  clientSecret: process.env.GITHUB_CLIENT_SECRET!,
  callbackURL: '/auth/github/callback',
  scope: ['repo', 'read:user', 'user:email']
}, async (accessToken: string, _refreshToken: string, profile: any, done: any) => {
  try {
    const user = await prisma.user.upsert({
      where: { githubId: profile.id },
      update: {
        accessToken,
        username: profile.username ?? '',
        avatarUrl: profile.photos?.[0]?.value ?? ''
      },
      create: {
        githubId: profile.id,
        username: profile.username ?? '',
        avatarUrl: profile.photos?.[0]?.value ?? '',
        accessToken
      }
    });
    return done(null, user);
  } catch (err) {
    return done(err);
  }
}));

passport.serializeUser((user: any, done: (err: any, user?: any) => void) => {
  done(null, user.id);
});

passport.deserializeUser(async (id: string, done: (err: any, user?: any) => void) => {
  try {
    const user = await prisma.user.findUnique({ where: { id } });
    done(null, user);
  } catch (err) {
    done(err);
  }
});

export default passport;