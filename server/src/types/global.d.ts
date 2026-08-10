declare module 'connect-sqlite3' {
  import type session from 'express-session';
  function connectSqlite3(session: typeof import('express-session')): typeof import('express-session').Store;
  export default connectSqlite3;
}

declare module 'passport';
declare module 'passport-github2';
declare module 'cors';

declare global {
  namespace Express {
    interface User {
      [key: string]: any;
    }

    interface Request {
      isAuthenticated(): boolean;
      logout(callback: (err: any) => void): void;
      user?: User;
    }
  }
}