import path from 'node:path';

export const USERS = ['standard_user', 'overdraft_user', 'frozen_user', 'error_user'] as const;

export type UserName = (typeof USERS)[number];

export const AUTH_DIR = path.resolve(__dirname, '../../playwright/.auth');

export const authStatePath = (user: UserName): string => path.join(AUTH_DIR, `${user}.json`);
