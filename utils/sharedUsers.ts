import axios from "axios";

export interface SharedUserItem {
  email?: string;
  userId?: string;
  id?: string;
  username?: string;
  userName?: string;
  handle?: string;
  firstName?: string;
  lastName?: string;
  name?: string;
  avatar?: string;
  avatarUrl?: string;
  photoURL?: string;
  picture?: string;
  image?: string;
  [key: string]: any;
}

const USERS_TTL_MS = 60 * 1000;
let usersCache: { at: number; users: SharedUserItem[] } | null = null;
let usersInflight: Promise<SharedUserItem[]> | null = null;

/**
 * Shared `/api/users` fetcher with in-flight Promise deduplication and a 60s memory cache.
 * Prevents N cards or components mounting simultaneously from firing N full-table user scans.
 */
export function getSharedUsers(timeout = 15000): Promise<SharedUserItem[]> {
  if (usersCache && Date.now() - usersCache.at < USERS_TTL_MS) {
    return Promise.resolve(usersCache.users);
  }
  if (usersInflight) {
    return usersInflight;
  }

  usersInflight = axios
    .get("/api/users", { withCredentials: true, timeout })
    .then((res) => {
      const d = res.data;
      const list: SharedUserItem[] =
        d?.users ||
        d?.data?.users ||
        d?.data ||
        d?.allUsers ||
        d?.userList ||
        (Array.isArray(d) ? d : []);
      usersCache = { at: Date.now(), users: Array.isArray(list) ? list : [] };
      return usersCache.users;
    })
    .catch(() => {
      if (usersCache) return usersCache.users;
      return [];
    })
    .finally(() => {
      usersInflight = null;
    });

  return usersInflight;
}
