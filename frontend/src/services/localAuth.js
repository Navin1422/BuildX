import seedUsers from '../data/users.json';

const STORAGE_KEY = 'buildx-local-users';
const LOCAL_TOKEN_PREFIX = 'local-';

const createHttpError = (status, message) => {
  const err = new Error(message);
  err.response = {
    status,
    data: { error: message },
  };
  return err;
};

const readStoredUsers = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const writeStoredUsers = (users) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota / private-mode write failures
  }
};

const toPublicUser = (user) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  role: user.role || 'owner',
  created_at: user.created_at,
});

const makeTokens = (userId) => ({
  access: `${LOCAL_TOKEN_PREFIX}access-${userId}-${Date.now()}`,
  refresh: `${LOCAL_TOKEN_PREFIX}refresh-${userId}-${Date.now()}`,
});

export const isLocalToken = (token) =>
  typeof token === 'string' && token.startsWith(LOCAL_TOKEN_PREFIX);

export const shouldUseLocalAuthOnly = () => {
  if (import.meta.env.VITE_STANDALONE_AUTH === 'true') return true;
  if (import.meta.env.VITE_STANDALONE_AUTH === 'false') return false;
  return !import.meta.env.VITE_API_URL && import.meta.env.PROD;
};

export const canFallbackToLocalAuth = () =>
  import.meta.env.VITE_STANDALONE_AUTH !== 'false';

export const getLocalUsers = () => {
  const merged = new Map();

  for (const user of Array.isArray(seedUsers) ? seedUsers : []) {
    if (user?.email) {
      merged.set(user.email.trim().toLowerCase(), user);
    }
  }

  for (const user of readStoredUsers()) {
    if (user?.email) {
      merged.set(user.email.trim().toLowerCase(), user);
    }
  }

  return Array.from(merged.values());
};

export const localAuth = {
  async login(email, password) {
    const normalizedEmail = (email || '').trim().toLowerCase();
    if (!normalizedEmail || !password) {
      throw createHttpError(400, 'Email and password are required');
    }

    const user = getLocalUsers().find(
      (u) => u.email?.trim().toLowerCase() === normalizedEmail
    );

    if (!user || user.password !== password) {
      throw createHttpError(401, 'Invalid email or password');
    }

    return {
      data: {
        user: toPublicUser(user),
        tokens: makeTokens(user.id),
      },
    };
  },

  async register(name, email, password) {
    const normalizedName = (name || '').trim();
    const normalizedEmail = (email || '').trim().toLowerCase();

    if (!normalizedName || !normalizedEmail || !password) {
      throw createHttpError(400, 'Name, email, and password are required');
    }

    if (password.length < 8) {
      throw createHttpError(400, 'Password must be at least 8 characters');
    }

    const existing = getLocalUsers().find(
      (u) => u.email?.trim().toLowerCase() === normalizedEmail
    );
    if (existing) {
      throw createHttpError(409, 'Email already registered');
    }

    const newUser = {
      id: `local-user-${Date.now()}`,
      name: normalizedName,
      email: normalizedEmail,
      password,
      role: 'owner',
      created_at: new Date().toISOString(),
    };

    const stored = readStoredUsers();
    writeStoredUsers([...stored, newUser]);

    return {
      data: {
        user: toPublicUser(newUser),
        tokens: makeTokens(newUser.id),
      },
    };
  },

  async me(currentUser) {
    if (!currentUser) {
      throw createHttpError(401, 'Not authenticated');
    }
    return { data: toPublicUser(currentUser) };
  },
};
