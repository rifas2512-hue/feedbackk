const users = new Map();

const createUser = (payload) => {
  const user = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    ...payload,
    role: payload.role || 'user',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  users.set(user.email.toLowerCase(), user);
  return user;
};

const findUserByEmail = (email) => users.get(String(email).toLowerCase()) || null;
const findUserById = (id) => [...users.values()].find((user) => user.id === Number(id)) || null;

const updateUser = (email, patch) => {
  const current = findUserByEmail(email);
  if (!current) return null;

  const updated = { ...current, ...patch, updatedAt: new Date().toISOString() };
  users.set(email.toLowerCase(), updated);
  return updated;
};

module.exports = { users, createUser, findUserByEmail, findUserById, updateUser };
